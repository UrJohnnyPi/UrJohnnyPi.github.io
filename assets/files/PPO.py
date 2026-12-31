# ppo_clip_acrobot.py

import os
import time
import random
import gymnasium as gym
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
import matplotlib.pyplot as plt
from torch.distributions import Categorical


# ============================================================
# 1. 超参数
# ============================================================

ENV_NAME = "Acrobot-v1"

MODEL_PATH = "ppo_acrobot.pt"

SEED = 42

GAMMA = 0.99
LAMBDA = 0.95

CLIP_EPS = 0.2
LR = 3e-4

STEPS_PER_UPDATE = 2048
UPDATE_TIMES = 500
TRAIN_EPOCHS = 10
MINIBATCH_SIZE = 256

VALUE_COEF = 0.5
ENTROPY_COEF = 0.01

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"


def set_seed(seed):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)


# ============================================================
# 2. Actor-Critic 网络
# ============================================================

class ActorCritic(nn.Module):
    def __init__(self, obs_dim, act_dim):
        super().__init__()

        self.backbone = nn.Sequential(
            nn.Linear(obs_dim, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
        )

        self.actor = nn.Linear(64, act_dim)
        self.critic = nn.Linear(64, 1)

    def forward(self, obs):
        h = self.backbone(obs)

        logits = self.actor(h)
        value = self.critic(h).squeeze(-1)

        return logits, value

    def get_action(self, obs):
        obs = torch.tensor(
            obs,
            dtype=torch.float32,
            device=DEVICE
        ).unsqueeze(0)

        with torch.no_grad():
            logits, value = self.forward(obs)
            dist = Categorical(logits=logits)

            action = dist.sample()
            log_prob = dist.log_prob(action)

        return action.item(), log_prob.item(), value.item()

    def evaluate_actions(self, obs, actions):
        logits, values = self.forward(obs)
        dist = Categorical(logits=logits)

        log_probs = dist.log_prob(actions)
        entropy = dist.entropy()

        return log_probs, entropy, values


# ============================================================
# 3. 计算 GAE
# ============================================================

def compute_gae(rewards, dones, values, next_value):
    """
    rewards:    r_t
    dones:      是否结束
    values:     V(s_t)
    next_value: 最后一个状态的 V(s_{t+1})

    返回：
    advantages: A_t^GAE
    returns:    用来训练 Critic 的目标值
    """

    advantages = []
    gae = 0.0

    values = values + [next_value]

    for t in reversed(range(len(rewards))):
        mask = 1.0 - dones[t]

        delta = rewards[t] + GAMMA * values[t + 1] * mask - values[t]

        gae = delta + GAMMA * LAMBDA * mask * gae

        advantages.insert(0, gae)

    advantages = np.array(advantages, dtype=np.float32)

    returns = advantages + np.array(values[:-1], dtype=np.float32)

    return advantages, returns


# ============================================================
# 4. 保存模型
# ============================================================

def save_model(model, model_path=MODEL_PATH):
    torch.save(model.state_dict(), model_path)
    print(f"模型已保存：{model_path}")


# ============================================================
# 5. 加载模型
# ============================================================

def load_model(model_path=MODEL_PATH):
    env = gym.make(ENV_NAME)

    obs_dim = env.observation_space.shape[0]
    act_dim = env.action_space.n

    env.close()

    model = ActorCritic(obs_dim, act_dim).to(DEVICE)

    model.load_state_dict(
        torch.load(model_path, map_location=DEVICE)
    )

    model.eval()

    print(f"模型已加载：{model_path}")

    return model


# ============================================================
# 6. 训练 PPO-Clip
# ============================================================

def train():
    set_seed(SEED)

    env = gym.make(ENV_NAME)
    obs, _ = env.reset(seed=SEED)

    obs_dim = env.observation_space.shape[0]
    act_dim = env.action_space.n

    model = ActorCritic(obs_dim, act_dim).to(DEVICE)
    optimizer = optim.Adam(model.parameters(), lr=LR)

    episode_return = 0
    all_returns = []

    for update in range(1, UPDATE_TIMES + 1):

        obs_buf = []
        act_buf = []
        logp_buf = []
        reward_buf = []
        done_buf = []
        value_buf = []

        # ------------------------------------------------------------
        # 6.1 用旧策略 πθ_old 采集一批数据
        # ------------------------------------------------------------

        for _ in range(STEPS_PER_UPDATE):
            action, log_prob, value = model.get_action(obs)

            next_obs, reward, terminated, truncated, _ = env.step(action)
            done = terminated or truncated

            obs_buf.append(obs)
            act_buf.append(action)
            logp_buf.append(log_prob)
            reward_buf.append(reward)
            done_buf.append(float(done))
            value_buf.append(value)

            episode_return += reward
            obs = next_obs

            if done:
                all_returns.append(episode_return)
                episode_return = 0
                obs, _ = env.reset()

        # ------------------------------------------------------------
        # 6.2 计算优势函数 A_t^GAE
        # ------------------------------------------------------------

        with torch.no_grad():
            obs_tensor = torch.tensor(
                obs,
                dtype=torch.float32,
                device=DEVICE
            ).unsqueeze(0)

            _, next_value = model(obs_tensor)
            next_value = next_value.item()

        advantages, returns = compute_gae(
            reward_buf,
            done_buf,
            value_buf,
            next_value
        )

        obs_tensor = torch.tensor(
            np.array(obs_buf),
            dtype=torch.float32,
            device=DEVICE
        )

        act_tensor = torch.tensor(
            act_buf,
            dtype=torch.long,
            device=DEVICE
        )

        old_logp_tensor = torch.tensor(
            logp_buf,
            dtype=torch.float32,
            device=DEVICE
        )

        adv_tensor = torch.tensor(
            advantages,
            dtype=torch.float32,
            device=DEVICE
        )

        ret_tensor = torch.tensor(
            returns,
            dtype=torch.float32,
            device=DEVICE
        )

        data_size = len(obs_buf)

        # ------------------------------------------------------------
        # 6.3 用这批旧数据重复训练多轮
        # ------------------------------------------------------------

        model.train()

        for _ in range(TRAIN_EPOCHS):
            indices = np.arange(data_size)
            np.random.shuffle(indices)

            for start in range(0, data_size, MINIBATCH_SIZE):
                mb_idx = indices[start:start + MINIBATCH_SIZE]
                mb_obs = obs_tensor[mb_idx]
                mb_act = act_tensor[mb_idx]
                mb_old_logp = old_logp_tensor[mb_idx]
                mb_adv = adv_tensor[mb_idx]
                mb_ret = ret_tensor[mb_idx]

                new_logp, entropy, value = model.evaluate_actions(mb_obs, mb_act)
                ratio = torch.exp(new_logp - mb_old_logp)

                unclipped = ratio * mb_adv

                clipped = torch.clamp(ratio, 1 - CLIP_EPS, 1 + CLIP_EPS) * mb_adv

                actor_loss = -torch.min(unclipped, clipped).mean()
                critic_loss = 0.5 * (mb_ret - value).pow(2).mean()
                entropy_loss = -entropy.mean()
                loss = (actor_loss
                        + VALUE_COEF * critic_loss
                        + ENTROPY_COEF * entropy_loss)

                optimizer.zero_grad()
                loss.backward()
                # 对模型参数的梯度做裁剪，防止梯度过大导致训练不稳定。
                nn.utils.clip_grad_norm_(model.parameters(), 0.5)
                optimizer.step()

        if len(all_returns) >= 10:
            recent_return = np.mean(all_returns[-10:])
        else:
            recent_return = np.nan

        print(
            f"Update {update:03d} | "
            f"Episode Num {len(all_returns):04d} | "
            f"Recent Return {recent_return:.1f}"
        )

        # Acrobot-v1 中，平均回报超过 -100 基本说明学得不错
        if len(all_returns) >= 20 and np.mean(all_returns[-20:]) > -100:
            print("最近 20 局平均回报超过 -100，训练效果已经不错。")
            break

    env.close()

    save_model(model, MODEL_PATH)

    plot_curve(all_returns)

    return model


# ============================================================
# 7. 画训练曲线
# ============================================================

def plot_curve(returns):
    if len(returns) == 0:
        return

    plt.figure(figsize=(8, 4))

    plt.plot(
        returns,
        label="Episode Return"
    )

    if len(returns) >= 20:
        moving_avg = np.convolve(
            returns,
            np.ones(20) / 20,
            mode="valid"
        )

        plt.plot(
            np.arange(19, 19 + len(moving_avg)),
            moving_avg,
            label="20-Episode Moving Average"
        )

    plt.xlabel("Episode")
    plt.ylabel("Return")
    plt.title("PPO-Clip on Acrobot-v1")
    plt.legend()
    plt.tight_layout()
    plt.savefig("training_curve.png", dpi=150)

    print("训练曲线已保存：training_curve.png")


# ============================================================
# 8. 直接运行环境演示最终模型
# ============================================================

def run_demo(model):
    """
    直接打开 Gym 环境窗口，演示最终训练好的策略。
    """

    model.eval()

    env = gym.make(ENV_NAME, render_mode="human")
    obs, _ = env.reset(seed=SEED + 1000)

    # 先渲染第一帧，确保窗口弹出来
    env.render()

    total_reward = 0
    done = False
    step_count = 0

    while not done:
        obs_tensor = torch.tensor(
            obs,
            dtype=torch.float32,
            device=DEVICE
        ).unsqueeze(0)

        with torch.no_grad():
            logits, _ = model(obs_tensor)

            # 演示时使用贪心策略：选择概率最大的动作
            action = torch.argmax(logits, dim=-1).item()

        obs, reward, terminated, truncated, _ = env.step(action)
        done = terminated or truncated

        # 显式渲染
        env.render()

        # 放慢速度，方便课堂看清楚
        time.sleep(0.03)

        total_reward += reward
        step_count += 1

    print(f"演示步数：{step_count}")
    print(f"演示这一局的总回报：{total_reward:.1f}")

    # 不要马上关闭窗口，等你按回车再关
    input("演示结束，按 Enter 关闭窗口...")

    env.close()


# ============================================================
# 9. 主程序：训练 / 加载 / 演示
# ============================================================

if __name__ == "__main__":
    print(f"当前设备：{DEVICE}")

    if os.path.exists(MODEL_PATH):
        print(f"检测到已有模型文件：{MODEL_PATH}")
        print("1. 加载已有模型并演示")
        print("2. 重新训练模型并覆盖保存")

        choice = input("请选择 1 或 2：").strip()

        if choice == "2":
            model = train()
        else:
            model = load_model(MODEL_PATH)
    else:
        print("没有检测到已有模型，开始训练。")
        model = train()

    run_demo(model)