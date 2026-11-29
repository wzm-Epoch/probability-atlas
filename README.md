# 概率图谱 · Probability Atlas

面向考研数学一的概率论与数理统计学习网站。学习结构参考同目录下的「线性图谱」，可由课程地图进入八章和 32 个小节，每节含核心概念、公式、分步例题及 5–6 道原创练习。

[在线学习 · GitHub Pages](https://wzm-epoch.github.io/probability-atlas/)

- 交互实验覆盖贝叶斯更新、正态曲线、中心极限定理与检验的两类错误。
- 课程地图首次打开时显示列表。首页与章内共用视图选择，刷新或重新打开时恢复当前浏览器保存的选择。切换到路线后，节点显示各章、各小节的原创题完成进度，章末挑战进入该章原创训练。
- 原创题库有 174 道题，包含 96 道单选、41 道填空和 37 道多问解答。可按章节、考点和题型筛选。填空支持整数、小数和等值分数，解答题可先演算，再对照分步解析自评。
- 历年真题覆盖 2007–2026 年数学一概率统计部分，每年 5 道，共 100 道。可按年份、章节、考点和原卷题型筛选。每题提供原卷题号、试卷出处和独立解析。部分符号填空在站内改为单选，题库和题目页均有标注。
- 公式查询收录 66 条公式、判定和解题方法，支持组合搜索关键词、章节和条目类型，并链接对应小节。
- 错题可标记错因。按时答对后依次间隔 1、3、7、21 天复习，答错后从头安排。进度保存在当前浏览器及网站地址下。

## 课程范围

八章以研招网公开的往年全国统考数学一大纲为范围依据。高等教育出版社书目可确认 2027 年版的书目信息。2027 年正式版正文的逐条要求和页码尚未核对。小节例题和原创题库用于巩固知识。真题训练按卷面年份与题号重新表述题目。

- [研招网公开大纲的概率论与数理统计部分](https://yz.chsi.com.cn/kyzx/math/201209/20120918/343664987-4.html)
- [高等教育出版社 2027 年版书目](https://xuanshu.hep.com.cn/front/book/findBookDetails?bookId=6aa1910be119ac97297a608f)
- [2007–2009 年数学一试卷转录索引](https://github.com/TsekaLuk/Kaoyan-Math1-Papers/blob/main/papers/README.md)
- [2010–2025 年数学一试卷转录索引](https://github.com/3056810551/Math-I-Past-Exams)
- [研招网 2011 年试卷](https://yz.chsi.com.cn/kyzx/math/201101/20110117/160845650.html) · [研招网 2012 年试卷](https://yz.chsi.com.cn/kyzx/math/201201/20120110/276632770.html) · [2012 年试卷的可读表格转录](https://www.csgraduates.com/study_methods/math/math1/2012/)
- [2026 年数学一试卷 PDF](https://static.kaoyan.cn/file/question/2025/12/27/f3a552ec0d163308d2ac28dc7a10bbd0.pdf)

## 本地运行

Windows 下构建完成后可双击「打开概率图谱.cmd」，它在本机 4176 端口启动预览并打开浏览器。运行时保留命令窗口。也可直接运行以下命令，要求 Node.js 22.18 或更新版本。

~~~powershell
npm.cmd ci
npm.cmd run dev
~~~

~~~powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
~~~

构建产物在 dist/，可以交给静态 HTTP 服务。章、节和工具页使用 URL 的片段路由，支持直接访问和刷新。不同端口的学习记录由浏览器独立保存。

GitHub Pages 通过 GitHub Actions 发布。更新 main 分支后，工作流会运行测试、构建网站并部署 dist/。

课程和基础自测在 src/course.ts，扩展原创内容在 src/practice-content.ts，历年真题在 src/exam-content.ts，公式条目在 src/formula-library.ts，判题和复习逻辑在 src/study.ts。
