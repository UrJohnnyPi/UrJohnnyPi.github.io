// Blog 目录 · 只改这个文件，保存后双击 index.html 预览。
// 分类栏、标题编号、分类总数、附件数自动生成。上下移动整段即可调整顺序。
// 每个条目末尾保留英文逗号。请只放想公开的链接，文件本身也会公开。
//
// 新增一篇笔记：复制下面这行到对应的「内容」里，去掉行首的 // 并换成真实链接。
// { 标题: "笔记标题", 链接: "https://my.feishu.cn/docx/替换成文档标识" },
//
// 新增分类：复制下面三行到最末尾的 ]; 前面，去掉每行的 // 并修改。
// { 分类: "新分类", 内容: [
//   { 标题: "第一篇笔记", 链接: "https://my.feishu.cn/docx/替换成文档标识" },
// ] },
//
// 「分类」不用写编号。选填「英文」和「文件夹」，笔记可选填「关键词」方便搜索。
// 已有「标识」供学习路径和旧网址跳转，改名时请保留。新增分类可以不填，不能重复。
// 可用「子目录」分组，用「附件」放文件。写法见强化学习和 World model。
// 如需让筛选栏更短，可在分类中添加 短名: "简称" 和 英文短名: "Short name"。

window.BLOG_CONFIG = [
  {
    分类: "监督学习", 标识: "supervised", 英文: "Supervised learning",
    文件夹: "https://my.feishu.cn/drive/folder/CYuOfBdSploMKxdYPO8cXGQBnkg",
    内容: [
      { 标题: "监督学习", 链接: "https://my.feishu.cn/docx/CkN0daP5DolIWjxwoEjcCZXFnde", 关键词: "回归 分类 神经网络 transformer LLM embedding loss 梯度 批量" },
    ],
  },

  {
    分类: "无监督学习", 标识: "unsupervised", 英文: "Unsupervised learning",
    文件夹: "https://my.feishu.cn/drive/folder/O7Fpf60XvlQPnSde8QGcDz9vnxh",
    内容: [
      { 标题: "无监督学习", 链接: "https://my.feishu.cn/docx/LIbQd1iiaow1iTxtkW4cS0WmnPe", 关键词: "聚类 PCA K-means DBSCAN 簇 降维" },
    ],
  },

  {
    分类: "强化学习", 标识: "rl", 英文: "Reinforcement learning",
    文件夹: "https://my.feishu.cn/drive/folder/TgAwfGY9WlRkm2dUugEc1pmKnGg",
    内容: [
      { 标题: "强化学习", 链接: "https://my.feishu.cn/docx/Q2VUdu1OBopiLFx4aUmc7Ewcnig", 关键词: "reward PPO DQN Q-learning 奖励" },
      { 附件: "《RethinkFun强化学习》第一章.pdf", 链接: "https://my.feishu.cn/file/DO6EbWYxzoT9YNx8awQcIfcXnUg" },
      { 附件: "《RethinkFun强化学习》第二章.pdf", 链接: "https://my.feishu.cn/file/WCuYb7qgUorf4ixTLyecIsMjn2e" },
      { 附件: "《RethinkFun强化学习》第三章.pdf", 链接: "https://my.feishu.cn/file/PYBZb8n4rokIBgxDpcAc91Sun6c" },
      { 附件: "《RethinkFun强化学习》第四章.pdf", 链接: "https://my.feishu.cn/file/ToYcbyOd3oOXXgx4XElcvBvwncd" },
      { 附件: "《RethinkFun强化学习》第五章.pdf", 链接: "https://my.feishu.cn/file/IM8wbCBSboLwMxxY6dtcUFQMnpf" },
      { 附件: "cliff_walking.py", 链接: "https://my.feishu.cn/file/Pd7obeqnIojbj0xqVDCc5eLdnZd" },
      { 附件: "lunar_lander.py", 链接: "https://my.feishu.cn/file/OrLwbVz22ouVG5xiH1ecNpsTnJd" },
      { 附件: "PPO.py", 链接: "https://my.feishu.cn/file/VfF1bRI3toMlLlxmVdIc7ZMHnab" },
    ],
  },

  {
    分类: "生成式AI", 标识: "genai", 英文: "Generative AI",
    文件夹: "https://my.feishu.cn/drive/folder/OuWQf2bkklQGrodDJlAcP4j3nkb",
    内容: [
      { 标题: "生成式AI", 链接: "https://my.feishu.cn/docx/XcjEdRPqvo4f0JxY7hqciEQhnjh", 关键词: "扩散 生成 GAN VAE diffusion" },
    ],
  },

  {
    分类: "World model", 标识: "world",
    文件夹: "https://my.feishu.cn/drive/folder/KWIufvieXl2Da1d4RJbccx60nId",
    内容: [
      { 子目录: "DINO-WM", 内容: [
        { 标题: "DINO-WM 技术架构：用目标图规划机器人动作", 链接: "https://my.feishu.cn/docx/Rgobd6WCFoClEax2KsjcsdBXn1b", 关键词: "PushT MPC CEM" },
      ] },
      { 子目录: "Dreamer", 内容: [
        { 标题: "Dreamer 4 技术架构说明", 链接: "https://my.feishu.cn/docx/YMZHdSPZ1optgexHd2xcXkDjn5g", 关键词: "Minecraft VPT" },
      ] },
      { 子目录: "JEPA", 内容: [
        { 标题: "JEPA", 链接: "https://my.feishu.cn/docx/PgiId3qF1ogYgkxArf8cDb3KnCg", 关键词: "VLA-JEPA LeJEPA 表示预测" },
      ] },
      { 子目录: "LingBot-World", 内容: [
        { 标题: "LingBot-World 技术架构详解", 链接: "https://my.feishu.cn/docx/Vgg1dm5DYoNy9mx56h2cbi2WnEf", 关键词: "MoBA" },
      ] },
      { 子目录: "PhysBrain", 内容: [
        { 标题: "PhysBrain 1.5：把“看懂、生成动作、预测未来”放进一个模型", 链接: "https://my.feishu.cn/docx/TVKldLUMaopyhxxs757cKcoInKg", 关键词: "VLA ActionPiece" },
      ] },
      { 子目录: "TD-MPC", 内容: [
        { 标题: "TD-MPC2 技术架构详解：从世界模型、训练机制到机器人决策", 链接: "https://my.feishu.cn/docx/IyofdjgEGoZOqKxjxn8cWLLDn9b", 关键词: "规划" },
      ] },
      { 子目录: "π", 内容: [
        { 标题: "π0.7 技术架构说明", 链接: "https://my.feishu.cn/docx/JDm1d4N0QonWwOxKI1McsQYpnhh", 关键词: "VLA Physical Intelligence" },
        { 标题: "π1 技术架构详解：从动作原生预训练、多层推理到机器人自主决策", 链接: "https://my.feishu.cn/docx/IONIdboYAoFpGQx1upcceptln2c", 关键词: "VLA Physical Intelligence" },
        { 附件: "pi1.pdf", 链接: "https://my.feishu.cn/file/RFpIbSudBoN0qPxw45ecR4t0nkG" },
      ] },
      { 标题: "brainwave", 链接: "https://my.feishu.cn/docx/AytUdlLa4o3hpcxUEvzc0AORnCf", 关键词: "RUA WAM world model 世界模型 VLA 思考" },
      { 标题: "评测", 链接: "https://my.feishu.cn/docx/Gm5QdqBBxo8quFxH8U9csKLinFc", 关键词: "WorldArena benchmark 机器人 评测 榜单 基准" },
    ],
  },

  {
    分类: "RUA", 标识: "rua",
    文件夹: "https://my.feishu.cn/drive/folder/AK2bfMbEAlzR2wd6Xbuc2C51nOg",
    内容: [
      { 标题: "HERON-WorldRUA：让机器人在动手之前，先理解自己所处的物理世界", 链接: "https://my.feishu.cn/docx/GG60dLdhQoOQ6DxVXl3cnGtznhf", 关键词: "Code-as-World 机器人" },
      { 标题: "Fast-RUA", 链接: "https://my.feishu.cn/docx/TFm3dGW1uoNFHgxEw5gcc3ElnDe" },
      { 标题: "Instant-RUA", 链接: "https://my.feishu.cn/docx/O1QydOqSSoh65Oxjzr9c0tlBnek" },
      { 标题: "Unified-RUA", 链接: "https://my.feishu.cn/docx/Vog3d4u8KobCV4xwr1pcbKufnLe" },
      { 标题: "PhysBrain 1.6", 链接: "https://my.feishu.cn/docx/SSTEdwob9oxgsCx3gIBcdONDn2f" },
    ],
  },

  {
    分类: "Pytorch", 标识: "torch",
    文件夹: "https://my.feishu.cn/drive/folder/Yb7lfQz9JlH32ddKsiJckVCXnnd",
    内容: [
      { 标题: "Pytorch-1", 链接: "https://my.feishu.cn/docx/ERY4dpkfLo8M9pxLL9MccsvEnEf", 关键词: "张量 CNN tensor Dataset DataLoader 训练" },
      { 标题: "Pytorch-2", 链接: "https://my.feishu.cn/docx/TQFFdSB4CocWskxwgf6cifeMnKd", 关键词: "自动求导 梯度 训练 NumPy autograd" },
      { 标题: "Pytorch-3", 链接: "https://my.feishu.cn/docx/FDuddW00doXY2axrsURcWznVnhb", 关键词: "NLP RNN Attention 注意力 翻译" },
      { 标题: "Pytorch-4", 链接: "https://my.feishu.cn/docx/KvYTd24iOozN6ExCsc9ckHP2nxC", 关键词: "TensorBoard 数据加载 pin memory" },
    ],
  },
];
