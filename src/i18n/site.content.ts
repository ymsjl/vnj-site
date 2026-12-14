import { t, type Dictionary } from 'intlayer';

// 导航、按钮、栏目标题等界面文案。长正文放在 src/content 中。
const siteContent = {
  key: 'site',
  content: {
    meta: {
      title: t({
        ja: 'VNJ株式会社 | 不動産開発・投資・運営',
        en: 'VNJ Co., Ltd. | Real estate development and operations',
        zh: 'VNJ株式会社 | 不動產開發・投資・營運',
      }),
      description: t({
        ja: 'VNJは、不動産の開発・投資・コンサルティング・運営を一体で手がける総合不動産会社です。',
        en: 'VNJ brings together real estate development, investment, consulting and property operations.',
        zh: 'VNJ 是整合不動產開發、投資、顧問與營運的綜合不動產企業。',
      }),
    },
    brandSuffix: t({ ja: '株式会社', en: 'Co., Ltd.', zh: '株式会社' }),
    skip: t({ ja: '本文へスキップ', en: 'Skip to content', zh: '跳至主要內容' }),
    primaryNav: t({ ja: 'メインメニュー', en: 'Primary', zh: '主選單' }),
    breadcrumbNav: t({ ja: 'パンくずリスト', en: 'Breadcrumb', zh: '麵包屑導覽' }),
    languageNav: t({ ja: '言語', en: 'Language', zh: '語言' }),
    nav: {
      home: t({ ja: 'トップ', en: 'Home', zh: '首頁' }),
      about: t({ ja: '企業理念', en: 'About', zh: '關於我們' }),
      businesses: t({ ja: '事業内容', en: 'Businesses', zh: '事業內容' }),
      projects: t({ ja: 'プロジェクト', en: 'Projects', zh: '專案' }),
      news: t({ ja: 'トピックス', en: 'News', zh: '最新消息' }),
      company: t({ ja: '会社概要', en: 'Company', zh: '公司概要' }),
      contact: t({ ja: 'お問い合わせ', en: 'Contact', zh: '聯絡我們' }),
    },
    hero: {
      titleLine1: t({ ja: 'Elevate Space.', en: 'Elevate Space.', zh: 'Elevate Space.' }),
      titleLine2: t({ ja: 'Maximize Value.', en: 'Maximize Value.', zh: 'Maximize Value.' }),
      lead: t({
        ja: '空間を進化させ、価値を最大限に引き出す。',
        en: 'We integrate development, operations, investment, consulting, and hotel management to maximize asset value.',
        zh: '讓空間進化，最大化價值。',
      }),
      cta: t({ ja: '事業を見る', en: 'Explore our businesses', zh: '瀏覽事業內容' }),
    },
    advantages: {
      imageAlt: t({
        ja: '大阪の都市景観',
        en: 'Osaka city skyline',
        zh: '大阪的城市景觀',
      }),
      integratedTitle: t({
        ja: '開発と運用の一体連携',
        en: 'Integrated development and operations',
        zh: '開發與營運的一體聯動',
      }),
      integratedBody: t({
        ja: '企画・開発・運営をひとつの視点でつなぎ、不動産の可能性を最大限に引き出します。',
        en: 'Planning, development and operations work as one process, unlocking the full potential of each property.',
        zh: '以一致視角串聯企劃、開發與營運，最大程度釋放不動產的可能性。',
      }),
      perspectiveTitle: t({
        ja: '長期的な視点',
        en: 'A long-term perspective',
        zh: '長期視野',
      }),
      perspectiveBody: t({
        ja: '大阪を拠点に、土地の特性と都市の変化を捉えながら、持続的な価値を創造します。',
        en: 'Based in Osaka, we respond to local characteristics and changing urban needs to create lasting value.',
        zh: '立足大阪，結合土地特性與城市變化，持續創造長期價值。',
      }),
    },
    servicesTitle: t({ ja: '事業内容', en: 'Our businesses', zh: '事業內容' }),
    projectsTitle: t({ ja: 'プロジェクト', en: 'Projects', zh: '專案' }),
    projectsKicker: t({ ja: 'OSAKA / SELECTED WORK', en: 'OSAKA / SELECTED WORK', zh: 'OSAKA / SELECTED WORK' }),
    projectsNote: t({
      ja: '大阪を中心に、住まいと街に新しい価値を生み出すプロジェクトへ取り組んでいます。\n開発から運営まで一貫して向き合い、その土地らしさを活かした空間をかたちにしています。',
      en: 'We develop residential and mixed-use spaces across Osaka.\nCreating lasting value through thoughtful, place-led design.',
      zh: '我們以大阪為中心，持續投入能為住宅與城市創造新價值的專案。\n從開發到營運皆一以貫之，打造能承接在地特色的空間。',
    }),
    topicsTitle: t({ ja: 'トピックス', en: 'Topics', zh: '最新消息' }),
    viewArchive: t({ ja: '一覧を見る', en: 'View archive', zh: '查看全部' }),
    allTopics: t({ ja: 'トピックス一覧', en: 'All topics', zh: '全部消息' }),
    projectMap: {
      viewProject: t({ ja: 'プロジェクトを見る', en: 'View project', zh: '查看專案' }),
      closePreview: t({ ja: '画像プレビューを閉じて地図に戻る', en: 'Close image and return to map', zh: '關閉圖片並返回地圖' }),
      note: t({
        ja: 'プロジェクトは行政区ごとに分類しています。地図のマーカーは正確な物件所在地を示すものではありません。',
        en: 'Projects are grouped by ward. Map markers do not show exact property locations.',
        zh: '專案依行政區分類。地圖標記不代表確切的物業位置。',
      }),
      credit: t({
        ja: 'NIIが処理した国土交通省の行政区域データ',
        en: 'Administrative boundaries from MLIT, processed by NII and simplified for this map',
        zh: '國土交通省行政區域資料，由 NII 處理並簡化為本地圖',
      }),
      other: t({ ja: 'その他・未分類', en: 'Other / not mapped', zh: '其他／未分類' }),
    },
    archiveTitle: t({ ja: 'トピックス', en: 'News', zh: '最新消息' }),
    kind: {
      project: t({ ja: 'プロジェクト', en: 'Project', zh: '專案' }),
      topic: t({ ja: 'トピックス', en: 'Topic', zh: '消息' }),
    },
    backToArchive: t({ ja: '一覧へ戻る', en: 'Back to archive', zh: '返回列表' }),
    otherServices: t({ ja: 'その他の事業', en: 'Other businesses', zh: '其他事業' }),
    about: {
      message: t({ ja: 'メッセージ', en: 'Message', zh: '企業訊息' }),
      mission: t({ ja: 'ミッション', en: 'Mission', zh: '使命' }),
      profile: t({ ja: '会社概要', en: 'Company profile', zh: '公司概要' }),
    },
    contact: {
      title: t({ ja: 'お問い合わせ', en: 'Contact VNJ', zh: '聯絡 VNJ' }),
      button: t({ ja: 'お問い合わせフォーム', en: 'Send an inquiry', zh: '填寫諮詢表單' }),
      office: t({ ja: '大阪本社', en: 'Osaka head office', zh: '大阪總公司' }),
      addressLine1: t({
        ja: '〒550-0011 大阪府大阪市西区阿波座1-3-15',
        en: '10F Kanden Real Estate Nishihonmachi Building',
        zh: '〒550-0011 大阪府大阪市西區阿波座1-3-15',
      }),
      addressLine2: t({
        ja: '関電不動産西本町ビル10階',
        en: '1-3-15 Awaza, Nishi-ku, Osaka 550-0011, Japan',
        zh: '關電不動產西本町大樓10樓',
      }),
    },
    contactPage: {
      lead: t({
        ja: '開発・投資・コンサルティング・運営に関するご相談は、下記フォームよりお問い合わせください。担当者より折り返しご連絡いたします。',
        en: 'For enquiries about development, investment, consulting or operations, please use the form below. A member of our team will be in touch.',
        zh: '有關開發、投資、顧問與營運的諮詢，請填寫以下表單，我們的負責人將盡快與您聯繫。',
      }),
      formTitle: t({ ja: 'お問い合わせフォーム', en: 'Inquiry form', zh: '諮詢表單' }),
      company: t({ ja: '会社名', en: 'Company name', zh: '公司名稱' }),
      name: t({ ja: 'お名前', en: 'Name', zh: '姓名' }),
      email: t({ ja: 'メールアドレス', en: 'Email', zh: '電子郵件' }),
      message: t({ ja: 'お問い合わせ内容', en: 'Inquiry details', zh: '諮詢內容' }),
      required: t({ ja: '必須', en: 'Required', zh: '必填' }),
      submit: t({ ja: '送信する', en: 'Send', zh: '送出' }),
      sending: t({ ja: '送信中…', en: 'Sending…', zh: '傳送中…' }),
      success: t({
        ja: '送信しました。お問い合わせありがとうございます。',
        en: 'Thank you. Your inquiry has been sent.',
        zh: '已送出，感謝您的諮詢。',
      }),
      error: t({
        ja: '送信できませんでした。時間をおいて再度お試しください。',
        en: 'Your inquiry could not be sent. Please try again later.',
        zh: '送出失敗，請稍後再試。',
      }),
      unavailable: t({
        ja: 'フォームは現在準備中です。',
        en: 'The inquiry form is not available yet.',
        zh: '表單尚在準備中。',
      }),
    },
    backToTop: t({ ja: 'ページトップへ', en: 'Back to top', zh: '回到頁首' }),
    notFound: {
      title: t({ ja: 'ページが見つかりません', en: 'Page not found', zh: '找不到頁面' }),
      body: t({
        ja: 'お探しのページは移動または削除された可能性があります。',
        en: 'The page you are looking for may have moved or no longer exists.',
        zh: '您要找的頁面可能已移動或不存在。',
      }),
      home: t({ ja: 'トップページへ', en: 'Go to the home page', zh: '回到首頁' }),
    },
  },
} satisfies Dictionary;

export default siteContent;
