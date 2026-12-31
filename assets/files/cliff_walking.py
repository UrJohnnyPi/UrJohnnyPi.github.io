import numpy as np
import gymnasium as gym

# ==========================================
# 1. 超参数设置
# ==========================================
EPSILON = 0.1
ALPHA = 0.1
GAMMA = 1.0
EPISODES = 500


# ==========================================
# 2. 策略定义 (Epsilon-Greedy)
# ==========================================
def epsilon_greedy(state, q_table, epsilon=EPSILON):
    if np.random.rand() < epsilon:
        return np.random.choice(4)  # 随机探索
    else:
        return np.argmax(q_table[state])  # 利用已知最优动作


# ==========================================
# 3. 算法训练函数
# ==========================================
def train_agent(algo='sarsa'):
    env = gym.make('CliffWalking-v1')
    # 创建 Q table。用 0初始化。形状为：状态数 x 动作数
    q_table = np.zeros((env.observation_space.n, env.action_space.n))
    rewards_per_episode = []

    for ep in range(EPISODES):
        state, _ = env.reset()
        action = epsilon_greedy(state, q_table)
        total_reward = 0
        done = False

        while not done:
            next_state, reward, terminated, truncated, _ = env.step(action)
            done = terminated or truncated
            total_reward += reward

            # SARSA 更新 (On-policy)
            if algo == 'sarsa':
                next_action = epsilon_greedy(next_state, q_table)
                td_target = reward + GAMMA * q_table[next_state][next_action] * (not done)
                q_table[state][action] += ALPHA * (td_target - q_table[state][action])
                action = next_action

            # Q-Learning 更新 (Off-policy)
            elif algo == 'q_learning':
                best_next_action = np.argmax(q_table[next_state])
                td_target = reward + GAMMA * q_table[next_state][best_next_action] * (not done)
                q_table[state][action] += ALPHA * (td_target - q_table[state][action])
                action = epsilon_greedy(next_state, q_table)

            state = next_state

        rewards_per_episode.append(total_reward)

    return q_table, rewards_per_episode


# ==========================================
# 4. 提取最终路线 (关闭探索 epsilon=0)
# ==========================================
def get_learned_path(q_table):
    env = gym.make('CliffWalking-v1')
    state, _ = env.reset()
    path = [state]
    done = False

    # 防止死循环的安全机制
    step_count = 0

    while not done and step_count < 100:
        # 完全贪婪策略 (epsilon=0)
        action = np.argmax(q_table[state])
        next_state, _, terminated, truncated, _ = env.step(action)
        done = terminated or truncated
        path.append(next_state)
        state = next_state
        step_count += 1

    return path


# ==========================================
# 5. 打印字符网格路线
# ==========================================
def print_grid(path, title):
    # CliffWalking 是 4行12列 的网格
    grid = np.full((4, 12), '·')

    # 标记特殊位置
    grid[3, 0] = 'S'  # Start
    grid[3, 11] = 'G'  # Goal
    for i in range(1, 11):
        grid[3, i] = 'C'  # Cliff

    # 在网格上标记路径 '*'
    for state in path:
        row = state // 12
        col = state % 12
        if grid[row, col] not in ['S', 'G', 'C']:
            grid[row, col] = '*'

    print(f"\n{title}")
    print("-" * 30)
    for row in grid:
        print(" ".join(row))
    print("-" * 30)


# ==========================================
# 6. 运行实验与结果展示
# ==========================================
print("正在训练 SARSA...")
q_sarsa, rewards_sarsa = train_agent(algo='sarsa')

print("正在训练 Q-Learning...")
q_qlearning, rewards_q_learning = train_agent(algo='q_learning')

# 打印路线
path_sarsa = get_learned_path(q_sarsa)
path_qlearning = get_learned_path(q_qlearning)

print_grid(path_sarsa, "SARSA 学到的安全路线 (On-policy)")
print_grid(path_qlearning, "Q-Learning 学到的最佳路线 (Off-policy)")

