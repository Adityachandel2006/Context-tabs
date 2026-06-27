// Built-in rules for context detection
export const BUILT_IN_RULES = [
  {
    id: 'coding',
    label: 'Coding',
    color: 'cyan', // chrome.tabGroups.ColorEnum matches: 'cyan'
    domains: [
      'github.com', 'gitlab.com', 'bitbucket.org', 'stackoverflow.com',
      'developer.mozilla.org', 'npmjs.com', 'crates.io', 'pypi.org',
      'react.dev', 'angular.io', 'vuejs.org', 'typescriptlang.org',
      'dev.to', 'medium.com/engineering', 'codepen.io', 'codesandbox.io',
      'replit.com', 'leetcode.com', 'hackerrank.com', 'mdn.mozilla.org',
      'docs.rs', 'pkg.go.dev'
    ],
    keywords: [
      'github', 'gitlab', 'code', 'programming', 'developer', 'api',
      'documentation', 'docs', 'npm', 'sdk', 'library', 'framework',
      'debug', 'error', 'stack trace', 'compiler', 'react', 'typescript',
      'javascript', 'git'
    ]
  },
  {
    id: 'research',
    label: 'Research',
    color: 'purple',
    domains: [
      'scholar.google.com', 'arxiv.org', 'researchgate.net', 'semanticscholar.org',
      'jstor.org', 'ieee.org', 'springer.com', 'nature.com', 'sciencedirect.com',
      'pubmed.ncbi.nlm.nih.gov', 'academia.edu', 'wikipedia.org'
    ],
    keywords: [
      'research', 'paper', 'journal', 'thesis', 'citation', 'abstract',
      'study', 'findings', 'patent', 'academic', 'arxiv', 'scientific'
    ]
  },
  {
    id: 'shopping',
    label: 'Shopping',
    color: 'pink',
    domains: [
      'amazon.com', 'amazon.in', 'flipkart.com', 'ebay.com', 'walmart.com',
      'target.com', 'bestbuy.com', 'etsy.com', 'aliexpress.com', 'myntra.com',
      'ajio.com'
    ],
    keywords: [
      'buy', 'cart', 'price', 'review', 'product', 'shipping', 'order',
      'deal', 'discount', 'sale', 'checkout', 'store', 'purchase'
    ]
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    color: 'orange',
    domains: [
      'youtube.com', 'netflix.com', 'spotify.com', 'twitch.tv', 'hulu.com',
      'disneyplus.com', 'vimeo.com', 'soundcloud.com', 'imdb.com'
    ],
    keywords: [
      'watch', 'video', 'movie', 'music', 'song', 'playlist', 'stream',
      'episode', 'series', 'trailer', 'gaming', 'show', 'gameplay'
    ]
  },
  {
    id: 'education',
    label: 'Education',
    color: 'green',
    domains: [
      'coursera.org', 'udemy.com', 'edx.org', 'khanacademy.org', 'duolingo.com',
      'w3schools.com', 'codecademy.com', 'freecodecamp.org', 'tutorialspoint.com'
    ],
    keywords: [
      'learn', 'course', 'tutorial', 'class', 'lecture', 'syllabus',
      'academy', 'lesson', 'study', 'education', 'school', 'assignment'
    ]
  },
  {
    id: 'productivity',
    label: 'Productivity',
    color: 'blue',
    domains: [
      'notion.so', 'drive.google.com', 'docs.google.com', 'sheets.google.com',
      'slides.google.com', 'figma.com', 'trello.com', 'asana.com', 'slack.com',
      'teams.microsoft.com', 'zoom.us', 'gmail.com', 'calendar.google.com',
      'miro.com', 'clickup.com', 'monday.com'
    ],
    keywords: [
      'doc', 'sheet', 'slide', 'notion', 'notes', 'workspace', 'project',
      'dashboard', 'task', 'board', 'design', 'figma', 'mail', 'calendar',
      'meeting', 'chat', 'collaboration'
    ]
  },
  {
    id: 'social',
    label: 'Social',
    color: 'pink',
    domains: [
      'twitter.com', 'x.com', 'facebook.com', 'linkedin.com', 'reddit.com',
      'instagram.com', 'pinterest.com', 'tiktok.com', 'discord.com'
    ],
    keywords: [
      'social', 'feed', 'post', 'tweet', 'profile', 'connect', 'community',
      'thread', 'subreddit', 'pin', 'message', 'network'
    ]
  },
  {
    id: 'news',
    label: 'News',
    color: 'yellow',
    domains: [
      'cnn.com', 'bbc.com', 'nytimes.com', 'reuters.com', 'techcrunch.com',
      'bloomberg.com', 'theverge.com', 'wired.com', 'forbes.com', 'news.google.com'
    ],
    keywords: [
      'news', 'headline', 'article', 'breaking', 'report', 'press',
      'journalist', 'coverage', 'politics', 'world', 'local'
    ]
  },
  {
    id: 'finance',
    label: 'Finance',
    color: 'green',
    domains: [
      'finance.yahoo.com', 'bloomberg.com', 'coinmarketcap.com', 'stripe.com',
      'paypal.com', 'chase.com', 'bankofamerica.com', 'tradingview.com',
      'fidelity.com', 'investopedia.com'
    ],
    keywords: [
      'finance', 'stock', 'crypto', 'portfolio', 'bank', 'payment',
      'invoice', 'billing', 'trading', 'market', 'chart', 'investment',
      'money', 'wallet'
    ]
  }
];

/**
 * Detect context based on URL and title
 * @param {string} urlString 
 * @param {string} title 
 * @param {Array} customRules 
 * @returns {object} Object containing contextId and matching rule properties
 */
export function detectTabContext(urlString, title, customRules = []) {
  if (!urlString) return { contextId: 'productivity', color: 'blue' };

  let url;
  try {
    url = new URL(urlString);
  } catch (e) {
    // If invalid URL, fallback to parsing title keywords
    return fallbackTitleMatch(title, customRules);
  }

  const hostname = url.hostname.toLowerCase();
  const titleLower = (title || '').toLowerCase();

  // 1. Check Custom Rules first (higher priority)
  for (const rule of customRules) {
    // URL matching (wildcards/domains)
    const urlMatches = rule.domains.some(domain => {
      const escapedDomain = domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|\\.)${escapedDomain}$`, 'i');
      return regex.test(hostname) || urlString.includes(domain);
    });

    if (urlMatches) {
      return { contextId: rule.id, color: rule.color || 'grey', custom: true, label: rule.label };
    }

    // Keyword matching
    const keywordMatches = rule.keywords.some(keyword => 
      titleLower.includes(keyword.toLowerCase())
    );

    if (keywordMatches) {
      return { contextId: rule.id, color: rule.color || 'grey', custom: true, label: rule.label };
    }
  }

  // 2. Check Built-in Rules
  for (const rule of BUILT_IN_RULES) {
    // Precise domain match or subdomain match
    const domainMatches = rule.domains.some(domain => {
      // e.g., if domain is "amazon.com", matches "amazon.com" or "www.amazon.com"
      return hostname === domain || hostname.endsWith('.' + domain);
    });

    if (domainMatches) {
      return { contextId: rule.id, color: rule.color, label: rule.label };
    }

    // Title keyword match
    const keywordMatches = rule.keywords.some(keyword => 
      titleLower.includes(keyword)
    );

    if (keywordMatches) {
      return { contextId: rule.id, color: rule.color, label: rule.label };
    }
  }

  // Default fallback context
  return { contextId: 'productivity', color: 'blue', label: 'Productivity' };
}

function fallbackTitleMatch(title, customRules) {
  const titleLower = (title || '').toLowerCase();

  for (const rule of customRules) {
    const keywordMatches = rule.keywords.some(keyword => 
      titleLower.includes(keyword.toLowerCase())
    );
    if (keywordMatches) return { contextId: rule.id, color: rule.color || 'grey', label: rule.label };
  }

  for (const rule of BUILT_IN_RULES) {
    const keywordMatches = rule.keywords.some(keyword => 
      titleLower.includes(keyword)
    );
    if (keywordMatches) return { contextId: rule.id, color: rule.color, label: rule.label };
  }

  return { contextId: 'productivity', color: 'blue', label: 'Productivity' };
}
