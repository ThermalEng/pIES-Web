---
title: 专业知识库
description: 面向一线能源、暖通、电气与咨询规划工程师的综合能源系统（IES）工程知识库：涵盖全周期 MILP 规划建模、分时电价与全税制财评、光储协同选型与调度实务。
---

# 综合能源系统专业知识库

<span class="pies-badge">工程方法论</span> &nbsp; <span class="pies-badge">与 pIES v2.0.0 实践同源</span>

::: info 栏目定位与适用读者
本知识库面向**能源规划、暖通空调、电气设计与投资咨询工程师**，聚焦综合能源系统（IES）规划与经济测算中反复遇到的底层工程问题，不讨论软件内部代码实现，而是以工程白话与可验证公式讲清「为什么要这样建模」「常见误差从何而来」「如何结合 pIES 落地验证」。
:::

## 专题目录

| 专题方向 | 文章标题 | 核心涵盖内容 | 推荐配套实操 |
| :--- | :--- | :--- | :--- |
| **规划建模方法** | [综合能源系统全周期 MILP 规划建模基础](/zh/knowledge/ies-milp-modeling-primer) | 典型日近似误差来源、全周期跨年时间耦合、并网购售互斥与来源分配守恒方程、规划变量与约束构造 | [25 年工程案例验证报告](/zh/tutorials/engineering-validation) |
| **电价与财税评价** | [分时电价、需量电费与全税制差额评价实务](/zh/knowledge/tou-demand-and-after-tax-npv) | 含税/不含税口径、共享增值税留抵池、直线折旧与期末残值回收、绝对评价 vs 差额评价及 IRR 语义 | [两个基础案例教程](/zh/tutorials/basic-cases) |
| **光储选型与调度** | [园区光储协同选型与充放调度工程要点](/zh/knowledge/storage-sizing-and-dispatch-guide) | 储能 2 小时倍率配比、充放效率与 SOC 边界、谷充峰放与月需量削峰机理、余电上网电价防套利与换新建模 | [从零建立项目教程](/zh/getting-started/build-from-scratch) |

## 在线体验与本地工具

- **免安装体验真实算例**：前往 [pIES 在线交互演示（demo.pies.maopao.fun）](https://demo.pies.maopao.fun/)，直接切换 5 年办公园区光储、1 年电热气园区与 25 年工业光伏三套脱敏预计算方案，交互检视拓扑、财务现金流与逐时运行曲线。
- **社区模型与预设**：访问 [pIES 社区市场（market.pies.maopao.fun）](https://market.pies.maopao.fun/) 获取官方与社区共享的设备模型、地区财税与算法插件。
- **一键本地部署**：按照 [安装部署指南](/zh/getting-started/installation) 在本机 Docker 中部署完整 pIES 工作台，开展自定义建模、长周期 MILP 求解与 AI（MCP）协同分析。
