# Design Spec: Home Team & Volunteer Buddy System 3.0

## 1. 产品概述 (Product Overview)

* **产品名称**：I Want To Mow Your Lawn - Home Team 协作系统
* [cite_start]**核心愿景**：从单次、孤立的任务转型为基于地理位置的长期社区链接（Home Team） [cite: 14, 18][cite_start]。在确保志愿者绝对自主权（不被社交义务束缚）的前提下，通过“礼仪网关”与“知识共享”提升服务的韧性与安全性 [cite: 18]。
* [cite_start]**核心价值主张**：围绕每个家庭或服务请求提供一个轻量级的团队视图 [cite: 4][cite_start]。化“被动补救”为“主动协作”，系统可以在接受工作时推荐附近的好友 [cite: 7]。
* [cite_start]**目标用户画像 (Personas)** [cite: 16]：
    * [cite_start]**Colby (效率专家)**：极度在意隐私，需要系统防范客户直接发邮件骚扰 [cite: 16, 17]。
    * [cite_start]**Mike (务实接力型)**：关注设备限制与物理边界，需要一键发起 Buddy 接力 [cite: 16, 17]。
    * [cite_start]**Springer (社交联结型)**：需要虚拟中转号码来隔开私人生活，同时渴望社区归属感 [cite: 16, 17]。
    
    * [cite_start]**Suzette (灵活参与型)**：受限于往返路程和时间，依赖极其精准的地理位置过滤 [cite: 16, 17]。

---

## 2. 视觉与交互方向 (Visual & Interaction Direction)

[cite_start]设计原则：透明但不暴露。志愿者能看到房主的一切风险，房主只能看到志愿者的边界协议 [cite: 19]。

* [cite_start]**色彩系统** [cite: 19]：
    * **主色（信任绿 #2D5A27）**：用于公益声明和安全通过。
    * **警示色（安全黄 #F2C94C）**：用于物理隐患（Hazard Map）标注。
    * **功能色（隐私蓝 #2F80ED）**：用于社交偏好模式展示。

---

## 3. 全局页面结构 (Page Structure)

### 3.1 志愿者 Dashboard & Profile (主入口)
* **顶部状态栏**：展示 Impact（总工时、服务次数）。
* [cite_start]**Dashboard 核心**：包含 `My active task` 列表，点击可进入对应 `xxxx’s task home page` [cite: 1]。
* [cite_start]**Profile 设置**：根据画像提供动态偏好展示 [cite: 18]。包含隐私屏障设置（虚拟号码）、设备过滤器配置及服务半径设定。

### 3.2 发现任务页 (Find Task Page)
[cite_start]整合主动匹配机制（Provocative Team Match System），作为任务门户 [cite: 1]。
* [cite_start]**导航栏**：距离筛选（3mile-5mile-10mile & more），以及“待组队任务/ 新任务/ 全部任务”切换按钮和排序方式 [cite: 1]。
* [cite_start]**任务缩略图**：展示客户姓名年龄、zip code、草坪简单描述、推荐工具、发布时期、距离 [cite: 1][cite_start]。使用不同的颜色区分新任务及未被人接受的任务 [cite: 1]。
* **匹配流**：
    * [cite_start]**选择新任务**：查看任务 $\rightarrow$ 是否邀请他人加入 $\rightarrow$ 填写时间 $\rightarrow$ 等待确认 [cite: 1][cite_start]。任务开始前 2h 停止邀请；面积过大且无人加入时，自动通知客户分次完成并返回任务池 [cite: 1]。
    * [cite_start]**加入他人队伍**：查看任务详情（面积、已接受的志愿者等） $\rightarrow$ 遵循第一个接受任务的人填写的时间 $\rightarrow$ 选择加入 [cite: 1]。

### 3.3 团队协作页 (Home Team Page)
[cite_start]每个活跃的服务请求都有一个小型“团队”视图 [cite: 4]。
* [cite_start]**入口**：`dashboard : my active task - xxxx’s task home page` [cite: 1]。
* **功能模块**：
    * [cite_start]**Client 服务历史**：日期及志愿者标注内容 [cite: 1]。
    * [cite_start]**Volunteer 信息**：姓名、头像、服务次数 [cite: 1]。
    * [cite_start]**临时聊天窗**：志愿者和志愿者，志愿者们和客户（任务完成 24h 后强制关闭） [cite: 1]。
    * [cite_start]**Pass-Off (传球按钮)**：点击“Pass to Buddy”，立即查看附近有空的志愿者（距离、装备、活跃状态），一键交出并附带可选备注 [cite: 6]。
    * [cite_start]**私密备忘录 (Feedback Layer)**：仅对志愿者和管理员开放的私人备忘录区，记录房主行为标志 [cite: 8, 9]。

---

## 4. 边界网关与评分系统 (The Shield & Scoring)

### 4.1 礼仪确认网关 (Etiquette Confirmation Gateway)
* [cite_start]**强制拦截**：客户必须完成“滑动确认（Swipe-to-Confirm）”协议，才能解锁志愿者的 ETA 或查看详情 [cite: 18, 19]。
* [cite_start]**核心禁令**：严禁私下索要志愿者的个人电话、邮箱或社交媒体账号 [cite: 18, 19]。
* [cite_start]**状态同步**：滑动成功后，志愿者端实时显示“客户已签署礼仪协议”标签 [cite: 18, 19]。

### 4.2 隐患地图 (Hazard Map)
* [cite_start]**持久化记录**：志愿者标记的物理隐患（如树桩、暗石）永久存在于该家庭的 Home Team 视图中 [cite: 18, 19][cite_start]。下一次不同志愿者接单时将直接看到预警 [cite: 18, 19]。
* [cite_start]**免责通知**：系统自动通知房主隐患已被标记以保护志愿者机器，无需房主亲自处理 [cite: 18, 19]。

### 4.3 多维互证评分系统
* **计分逻辑**（对客户隐藏）：
    * [cite_start]私下索要联系方式：严重违规，扣 30 分（1 次触发） [cite: 20]。
    * [cite_start]无视专注模式干扰：扣 15 分（需 2 名不同志愿者互证） [cite: 20]。
    * [cite_start]物理隐患不匹配：0 分（考虑到房主身体状况，仅记录不扣分） [cite: 20]。
* [cite_start]**优雅退出 (Graceful Exit)**：当礼仪分 < 60，触发风险预警 [cite: 21][cite_start]。管理员在查看私密备注后可执行静默注销 [cite: 10, 18][cite_start]，请求会以理由代码归档，没有尴尬的个人对话 [cite: 10]。

---

## 5. 技术约束 (Technical Constraints)
* [cite_start]**数据安全**：志愿者在 Home Team 的私密备注（Private notes）必须在前端与后台对客户级账号严格屏蔽隔离 [cite: 8]。
* [cite_start]**通讯时效**：临时聊天窗 API 必须在标志任务完成后的 24 小时精准切断 [cite: 1]。