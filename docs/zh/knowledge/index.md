---
title: 综合能源系统专业知识库
description: 面向一线能源、暖通、电气与咨询规划工程师的综合能源系统（IES）工程知识库：涵盖全周期 MILP 规划建模、分时电价与全税制财评、光储协同选型与调度实务。
---

# 综合能源系统专业知识库

<span class="pies-badge">工程方法论 · 可在 pIES 中复现验证</span>

::: info 栏目定位与适用读者
本知识库面向**能源规划、暖通空调、电气设计与投资咨询工程师**，聚焦综合能源系统（IES）规划与经济测算中的核心工程问题——结合工程原理与可验证公式，讲清「为什么要这样建模」「常见误差从何而来」「如何在 pIES 中落地验证」。
:::

## 专题目录

| 专题方向 | 文章标题 | 核心涵盖内容 | 推荐配套实操 |
| :--- | :--- | :--- | :--- |
| **规划建模方法** | [综合能源系统全周期 MILP 规划建模基础](/zh/knowledge/ies-milp-modeling-primer) | 典型日近似误差来源、全周期跨年时间耦合、并网购售互斥与来源分配守恒方程、规划变量与约束构造 | [25 年工程案例验证报告](/zh/tutorials/engineering-validation) |
| **电价与财税评价** | [分时电价、需量电费与全税制差额评价实务](/zh/knowledge/tou-demand-and-after-tax-npv) | 含税/不含税口径、共享增值税留抵池、直线折旧与期末残值回收、绝对评价 vs 差额评价及 IRR 语义 | [两个基础案例教程](/zh/tutorials/basic-cases) |
| **光储选型与调度** | [园区光储协同选型与充放调度工程要点](/zh/knowledge/storage-sizing-and-dispatch-guide) | 储能 2 小时倍率配比、充放效率与 SOC 边界、谷充峰放与月需量削峰机理、余电上网电价防套利与换新建模 | [从零建立项目教程](/zh/getting-started/build-from-scratch) |

## 公开课教材：《能源系统（Energy Systems）》

- **14 讲完整双语课程教材（含离线 KaTeX 数学排版与 67 幅教学图解）**：基于柏林工业大学（TU Berlin）Prof. Tom Brown 与 Dr. Fabian Neumann 开源课程（CC BY 4.0）本土化改编，覆盖能源平衡、时间序列、电网潮流、储能、线性优化、电力市场、跨区互联与部门耦合全体系。
  - [进入《能源系统》中文版 14 讲教材](/courses/energy-systems/index.html){target="_blank"} · [English Edition (14 Lectures)](/courses/energy-systems/en/index.html){target="_blank"}
  - [5 项 pIES 能源系统经典案例实操与 PyPSA 三方对比（VitePress 专题页）](/zh/tutorials/energy-systems-cases) · [课程配套实操手册与结果清单](/courses/energy-systems/pies-cases-guide.html){target="_blank"}

## 在线体验与本地工具

- **免安装体验真实算例**：前往 [pIES 在线交互演示（demo.pies.maopao.fun）](https://demo.pies.maopao.fun/)，直接切换 5 年办公园区光储、1 年电热气园区与 25 年工业光伏等预计算示范案例，交互检视拓扑、财务现金流与逐时运行曲线。
- **社区模型与预设**：访问 [pIES 社区市场（market.pies.maopao.fun）](https://market.pies.maopao.fun/) 获取官方与社区共享的设备模型、地区财税与算法插件。
- **一键本地部署**：按照 [安装部署指南](/zh/getting-started/installation) 在本机 Docker 中部署完整 pIES 工作台，开展自定义建模、长周期 MILP 求解与 AI（MCP）协同分析。
