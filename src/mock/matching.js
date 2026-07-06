// 智能匹配mock数据

// 企业-政策匹配结果
export const matchPolicyResult = {
  code: 200,
  message: 'success',
  data: {
    totalScore: 92,
    matchLevel: '高度匹配',
    dimensions: [
      { name: '行业匹配', score: 95, weight: 30, desc: '企业所属行业与政策支持行业高度一致' },
      { name: '区域匹配', score: 90, weight: 20, desc: '企业所在地在政策覆盖范围内' },
      { name: '规模匹配', score: 92, weight: 20, desc: '企业规模符合政策要求' },
      { name: '资质匹配', score: 88, weight: 15, desc: '企业资质符合政策申报条件' },
      { name: '语义匹配', score: 95, weight: 15, desc: '企业业务与政策支持方向高度相关' }
    ],
    policies: [
      {
        policyId: 1,
        title: '深圳市专精特新中小企业培育行动计划',
        level: 1,
        levelText: '国家级',
        policyType: '资金补贴',
        supportAmount: '最高200万元',
        matchScore: 95,
        matchReason: '行业高度匹配（制造业），企业规模符合要求，已具备专精特新资质',
        deadline: '2026-12-31'
      },
      {
        policyId: 2,
        title: '关于支持高新技术企业创新发展的若干措施',
        level: 1,
        levelText: '国家级',
        policyType: '税收优惠',
        supportAmount: '税收减免',
        matchScore: 92,
        matchReason: '企业具备高新技术企业资质，可享受税收减免政策',
        deadline: '2026-12-31'
      },
      {
        policyId: 5,
        title: '制造业单项冠军企业培育认定管理办法',
        level: 1,
        levelText: '国家级',
        policyType: '资质认定',
        supportAmount: '最高300万元',
        matchScore: 88,
        matchReason: '企业专注细分领域，符合单项冠军培育条件',
        deadline: '2026-10-31'
      }
    ]
  }
}

// 政府-企业匹配结果
export const matchEnterpriseResult = {
  code: 200,
  message: 'success',
  data: {
    totalScore: 88,
    matchLevel: '高度匹配',
    dimensions: [
      { name: '产业匹配', score: 92, weight: 35, desc: '企业产业方向与招商需求高度匹配' },
      { name: '规模匹配', score: 85, weight: 25, desc: '企业规模符合招商要求' },
      { name: '区域匹配', score: 90, weight: 20, desc: '企业有意愿落户目标区域' },
      { name: '资质匹配', score: 88, weight: 20, desc: '企业资质符合招商条件' }
    ],
    enterprises: [
      {
        entId: 1,
        entName: '深圳智芯半导体有限公司',
        industry: '信息技术',
        region: '深圳市',
        scaleText: '500-1000人',
        annualRevenue: '8.5亿',
        matchScore: 95,
        matchReason: '产业方向高度匹配，企业规模符合要求，已有落地经验'
      },
      {
        entId: 3,
        entName: '杭州海康机器人技术',
        industry: '制造业',
        region: '杭州市',
        scaleText: '1000-5000人',
        annualRevenue: '35亿',
        matchScore: 90,
        matchReason: '产业方向匹配，企业规模较大，有扩张需求'
      },
      {
        entId: 4,
        entName: '北京华大九天软件',
        industry: '信息技术',
        region: '北京市',
        scaleText: '500-1000人',
        annualRevenue: '6.2亿',
        matchScore: 88,
        matchReason: '产业方向匹配，企业技术实力强'
      }
    ]
  }
}

// 项目-投资匹配结果
export const matchProjectInvestResult = {
  code: 200,
  message: 'success',
  data: {
    totalScore: 90,
    matchLevel: '高度匹配',
    dimensions: [
      { name: '行业匹配', score: 95, weight: 30, desc: '项目行业与投资机构关注领域高度匹配' },
      { name: '阶段匹配', score: 88, weight: 25, desc: '项目阶段与投资机构投资阶段匹配' },
      { name: '规模匹配', score: 90, weight: 25, desc: '项目投资规模在机构投资范围内' },
      { name: '区域匹配', score: 85, weight: 20, desc: '项目所在地在投资机构覆盖范围内' }
    ],
    funds: [
      {
        fundId: 1,
        fundName: '红杉中国基金',
        fundTypeText: 'VC/PE',
        manageScale: '3000亿人民币',
        matchScore: 95,
        matchReason: '行业高度匹配，投资规模符合，历史案例丰富',
        investScaleMin: '500万',
        investScaleMax: '5亿'
      },
      {
        fundId: 4,
        fundName: '深创投',
        fundTypeText: 'VC/PE',
        manageScale: '4200亿人民币',
        matchScore: 92,
        matchReason: '产业方向匹配，本土机构优势，上市案例多',
        investScaleMin: '2000万',
        investScaleMax: '5亿'
      },
      {
        fundId: 2,
        fundName: 'IDG资本中国基金',
        fundTypeText: 'VC/PE',
        manageScale: '2000亿人民币',
        matchScore: 88,
        matchReason: '行业方向匹配，早期投资经验丰富',
        investScaleMin: '1000万',
        investScaleMax: '3亿'
      }
    ]
  }
}

// 自然语言匹配结果
export const naturalLanguageMatchResult = {
  code: 200,
  message: 'success',
  data: {
    query: '深圳市专精特新企业可申报的政策',
    parsedIntent: '查找企业可申报的政策，企业所在地为深圳市，资质为专精特新',
    matchType: 'policy',
    results: [
      {
        policyId: 1,
        title: '深圳市专精特新中小企业培育行动计划',
        level: 1,
        levelText: '国家级',
        policyType: '资金补贴',
        supportAmount: '最高200万元',
        matchScore: 98,
        matchReason: '完全匹配：深圳市政策，专精特新专属支持'
      },
      {
        policyId: 2,
        title: '关于支持高新技术企业创新发展的若干措施',
        level: 1,
        levelText: '国家级',
        policyType: '税收优惠',
        supportAmount: '税收减免',
        matchScore: 85,
        matchReason: '高度匹配：高新技术企业可享受税收优惠'
      },
      {
        policyId: 5,
        title: '制造业单项冠军企业培育认定管理办法',
        level: 1,
        levelText: '国家级',
        policyType: '资质认定',
        supportAmount: '最高300万元',
        matchScore: 80,
        matchReason: '相关：专精特新企业可进一步申报单项冠军'
      }
    ]
  }
}
