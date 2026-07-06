// 首页统计mock数据
export const homeStats = {
  code: 200,
  message: 'success',
  data: {
    policyCount: 48,
    enterpriseCount: 30,
    projectCount: 24,
    fundCount: 21,
    matchCount: 156,
    userCount: 1280,
    newPolicyThisWeek: 8,
    newEnterpriseThisWeek: 5,
    hotPolicies: [
      {
        policyId: 1,
        title: '深圳市专精特新中小企业培育行动计划',
        level: 1,
        levelText: '国家级',
        policyType: '资金补贴',
        publishUnit: '工业和信息化部',
        publishDate: '2026-06-15',
        deadline: '2026-12-31',
        industry: '制造业',
        browseCount: 2580,
        favoriteCount: 156,
        supportAmount: '最高200万元',
        intro: '为加快培育一批专业化、精细化、特色化、新颖化中小企业，推动中小企业高质量发展，特制定本行动计划。'
      },
      {
        policyId: 2,
        title: '关于支持高新技术企业创新发展的若干措施',
        level: 1,
        levelText: '国家级',
        policyType: '税收优惠',
        publishUnit: '科学技术部',
        publishDate: '2026-06-10',
        deadline: '2026-12-31',
        industry: '全行业',
        browseCount: 3120,
        favoriteCount: 218,
        supportAmount: '税收减免',
        intro: '为深入实施创新驱动发展战略，进一步加大对高新技术企业支持力度，推动高新技术产业高质量发展。'
      },
      {
        policyId: 7,
        title: '新能源汽车产业发展规划',
        level: 1,
        levelText: '国家级',
        policyType: '产业扶持',
        publishUnit: '国家发展和改革委员会',
        publishDate: '2026-05-20',
        deadline: '2027-12-31',
        industry: '新能源',
        browseCount: 3520,
        favoriteCount: 245,
        supportAmount: '多项扶持',
        intro: '为推动新能源汽车产业高质量发展，提升产业竞争力，加快汽车产业转型升级。'
      },
      {
        policyId: 8,
        title: '关于促进集成电路产业和软件产业高质量发展的税收政策',
        level: 1,
        levelText: '国家级',
        policyType: '税收优惠',
        publishUnit: '财政部',
        publishDate: '2026-05-15',
        deadline: '2030-12-31',
        industry: '信息技术',
        browseCount: 2890,
        favoriteCount: 198,
        supportAmount: '税收减免',
        intro: '为促进集成电路产业和软件产业高质量发展，国务院制定了相关税收优惠政策。'
      },
      {
        policyId: 5,
        title: '制造业单项冠军企业培育认定管理办法',
        level: 1,
        levelText: '国家级',
        policyType: '资质认定',
        publishUnit: '工业和信息化部',
        publishDate: '2026-06-01',
        deadline: '2026-10-31',
        industry: '制造业',
        browseCount: 1680,
        favoriteCount: 98,
        supportAmount: '最高300万元',
        intro: '为引导制造业企业专注于特定细分领域，提升核心竞争力，培育一批制造业单项冠军企业。'
      }
    ],
    recommendPolicies: [
      {
        policyId: 1,
        title: '深圳市专精特新中小企业培育行动计划',
        level: 1,
        levelText: '国家级',
        policyType: '资金补贴',
        publishUnit: '工业和信息化部',
        publishDate: '2026-06-15',
        deadline: '2026-12-31',
        industry: '制造业',
        browseCount: 2580,
        favoriteCount: 156,
        supportAmount: '最高200万元',
        intro: '为加快培育一批专业化、精细化、特色化、新颖化中小企业，推动中小企业高质量发展，特制定本行动计划。',
        matchScore: 95
      },
      {
        policyId: 2,
        title: '关于支持高新技术企业创新发展的若干措施',
        level: 1,
        levelText: '国家级',
        policyType: '税收优惠',
        publishUnit: '科学技术部',
        publishDate: '2026-06-10',
        deadline: '2026-12-31',
        industry: '全行业',
        browseCount: 3120,
        favoriteCount: 218,
        supportAmount: '税收减免',
        intro: '为深入实施创新驱动发展战略，进一步加大对高新技术企业支持力度，推动高新技术产业高质量发展。',
        matchScore: 92
      },
      {
        policyId: 7,
        title: '新能源汽车产业发展规划',
        level: 1,
        levelText: '国家级',
        policyType: '产业扶持',
        publishUnit: '国家发展和改革委员会',
        publishDate: '2026-05-20',
        deadline: '2027-12-31',
        industry: '新能源',
        browseCount: 3520,
        favoriteCount: 245,
        supportAmount: '多项扶持',
        intro: '为推动新能源汽车产业高质量发展，提升产业竞争力，加快汽车产业转型升级。',
        matchScore: 88
      }
    ]
  }
}

// 热门政策推荐
export const hotPolicies = {
  code: 200,
  message: 'success',
  data: [
    {
      policyId: 1,
      title: '深圳市专精特新中小企业培育行动计划',
      level: 1,
      levelText: '国家级',
      policyType: '资金补贴',
      publishUnit: '工业和信息化部',
      publishDate: '2026-06-15',
      deadline: '2026-12-31',
      industry: '制造业',
      browseCount: 2580,
      favoriteCount: 156,
      supportAmount: '最高200万元',
      intro: '为加快培育一批专业化、精细化、特色化、新颖化中小企业，推动中小企业高质量发展，特制定本行动计划。'
    },
    {
      policyId: 2,
      title: '关于支持高新技术企业创新发展的若干措施',
      level: 1,
      levelText: '国家级',
      policyType: '税收优惠',
      publishUnit: '科学技术部',
      publishDate: '2026-06-10',
      deadline: '2026-12-31',
      industry: '全行业',
      browseCount: 3120,
      favoriteCount: 218,
      supportAmount: '税收减免',
      intro: '为深入实施创新驱动发展战略，进一步加大对高新技术企业支持力度，推动高新技术产业高质量发展。'
    },
    {
      policyId: 3,
      title: '关于进一步加大增值税小规模纳税人减免力度的通知',
      level: 2,
      levelText: '省级',
      policyType: '税收减免',
      publishUnit: '财政部',
      publishDate: '2026-06-08',
      deadline: '2026-12-31',
      industry: '全行业',
      browseCount: 4820,
      favoriteCount: 312,
      supportAmount: '增值税减免',
      intro: '为进一步减轻小微企业税收负担，支持小微企业发展，对增值税小规模纳税人适用减免增值税政策。'
    },
    {
      policyId: 4,
      title: '高层次人才引进支持计划',
      level: 2,
      levelText: '省级',
      policyType: '人才补贴',
      publishUnit: '广东省人力资源和社会保障厅',
      publishDate: '2026-06-05',
      deadline: '2026-09-30',
      industry: '全行业',
      browseCount: 1950,
      favoriteCount: 142,
      supportAmount: '最高50万元',
      intro: '为深入实施人才强省战略，大力引进海内外高层次人才，为高质量发展提供人才支撑。'
    },
    {
      policyId: 5,
      title: '制造业单项冠军企业培育认定管理办法',
      level: 1,
      levelText: '国家级',
      policyType: '资质认定',
      publishUnit: '工业和信息化部',
      publishDate: '2026-06-01',
      deadline: '2026-10-31',
      industry: '制造业',
      browseCount: 1680,
      favoriteCount: 98,
      supportAmount: '最高300万元',
      intro: '为引导制造业企业专注于特定细分领域，提升核心竞争力，培育一批制造业单项冠军企业。'
    }
  ]
}

// 行业统计
export const industryStats = {
  code: 200,
  message: 'success',
  data: [
    { name: '制造业', enterpriseCount: 28 },
    { name: '信息技术', enterpriseCount: 22 },
    { name: '新能源', enterpriseCount: 18 },
    { name: '新材料', enterpriseCount: 15 },
    { name: '生物医药', enterpriseCount: 12 },
    { name: '节能环保', enterpriseCount: 10 },
    { name: '其他', enterpriseCount: 8 }
  ]
}
