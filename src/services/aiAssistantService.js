import { mockProducts } from '../data/mockProducts';
import { apiRequest, tokenStorage } from './api';

const CONVERSATION_KEY = 'productx_ai_conversation';
const MESSAGES_KEY = 'productx_ai_messages';

export const aiAssistantService = {
  // ── 1. Search Products Using Filters ────────────────────────
  searchProducts({ query = '', categorySlug = '', minPrice = 0, maxPrice = Infinity, inStockOnly = false }) {
    const q = query.toLowerCase().trim();

    return mockProducts.filter((product) => {
      // Query match (name, description, specs)
      if (q) {
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesDesc = product.description.toLowerCase().includes(q);
        const matchesCat = product.categories?.name.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCat) return false;
      }

      // Category match
      if (categorySlug && product.categories?.slug !== categorySlug) {
        return false;
      }

      // Price filter
      const price = Number(product.price);
      if (price < minPrice || price > maxPrice) {
        return false;
      }

      // Stock filter
      if (inStockOnly && product.stock <= 0) {
        return false;
      }

      return true;
    });
  },

  // ── 2. Fetch Complete Product Details ───────────────────────
  getProductDetails(productIdOrName) {
    if (typeof productIdOrName === 'number') {
      return mockProducts.find((p) => p.id === productIdOrName) || null;
    }

    const q = String(productIdOrName).toLowerCase().trim();
    return (
      mockProducts.find(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          q.includes(p.name.toLowerCase())
      ) || null
    );
  },

  // ── 3. Compare Selected Products ────────────────────────────
  compareProducts(productIdsOrNames) {
    const products = productIdsOrNames
      .map((item) => (typeof item === 'object' ? item : this.getProductDetails(item)))
      .filter(Boolean);

    if (products.length < 2) return null;

    const [p1, p2] = products;

    // Collect all spec keys from both products
    const specKeys = Array.from(
      new Set([
        ...Object.keys(p1.specs || {}),
        ...Object.keys(p2.specs || {}),
      ])
    );

    const rows = [
      {
        attribute: 'Category',
        val1: p1.categories?.name,
        val2: p2.categories?.name,
      },
      {
        attribute: 'Price',
        val1: p1.price,
        val2: p2.price,
        isPrice: true,
      },
      {
        attribute: 'Rating',
        val1: `${p1.rating} ★ (${p1.reviewsCount} reviews)`,
        val2: `${p2.rating} ★ (${p2.reviewsCount} reviews)`,
      },
      {
        attribute: 'Stock Status',
        val1: p1.stock > 0 ? `In Stock (${p1.stock})` : 'Out of Stock',
        val2: p2.stock > 0 ? `In Stock (${p2.stock})` : 'Out of Stock',
      },
      ...specKeys.map((key) => ({
        attribute: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
        val1: p1.specs?.[key] || '—',
        val2: p2.specs?.[key] || '—',
      })),
    ];

    const recommendationVerdict =
      p1.price < p2.price
        ? `${p1.name} offers better value at a lower price point, while ${p2.name} delivers higher-end premium features.`
        : `${p2.name} is the more budget-friendly option, whereas ${p1.name} provides flagship specifications.`;

    return {
      products: [p1, p2],
      rows,
      verdict: recommendationVerdict,
    };
  },

  // ── 4. Recommend Related Products ───────────────────────────
  recommendRelated(productOrId) {
    const target = typeof productOrId === 'object' ? productOrId : this.getProductDetails(productOrId);
    if (!target) return [];

    let recommendations = [];

    // If product has explicit related IDs
    if (target.relatedProductIds?.length) {
      recommendations = mockProducts.filter((p) =>
        target.relatedProductIds.includes(p.id)
      );
    }

    // Fallback: items in complementary category or same category
    if (recommendations.length < 3) {
      const more = mockProducts.filter(
        (p) => p.id !== target.id && !recommendations.some((r) => r.id === p.id)
      );
      recommendations = [...recommendations, ...more].slice(0, 3);
    }

    return recommendations.map((item) => {
      let reason = 'Popular companion product frequently bought together.';
      if (item.categories?.slug === 'accessories') {
        reason = `Essential accessory to power and protect your ${target.name}.`;
      } else if (item.categories?.slug === 'headphones') {
        reason = `Perfect high-fidelity audio companion for your ${target.name}.`;
      }
      return { product: item, reason };
    });
  },

  // ── 5. Natural Language Processing & Intent Router ──────────
  async processUserMessage(rawMessage) {
    const text = rawMessage.trim();

    // 1. If user is authenticated, query the Backend AI Service with Function Calling
    const token = tokenStorage.getAccessToken();
    if (token) {
      try {
        const response = await apiRequest('/ai/chat', {
          method: 'POST',
          body: JSON.stringify({ message: text }),
        });

        if (response?.success && response?.data?.message) {
          const msg = response.data.message;
          return {
            content: msg.content,
            type: msg.type || 'text',
            metadata: msg.metadata || null,
          };
        }
      } catch (err) {
        console.warn('Backend AI service call failed, using client-side fallback:', err.message);
      }
    }

    // 2. Client-side fallback engine for instant response or offline/unauthenticated mode
    const lowerText = text.toLowerCase();
    await new Promise((resolve) => setTimeout(resolve, 600));

    // A. Compare Intent: "compare X and Y" / "X vs Y"
    if (lowerText.includes('vs') || lowerText.includes('compare')) {
      let candidate1;
      let candidate2;

      if (lowerText.includes('iphone') && lowerText.includes('s24')) {
        candidate1 = 'iPhone 15';
        candidate2 = 'Samsung Galaxy S24';
      } else if (lowerText.includes('macbook') && (lowerText.includes('dell') || lowerText.includes('inspiron'))) {
        candidate1 = 'MacBook Air M3';
        candidate2 = 'Dell Inspiron 15';
      } else if (lowerText.includes('sony') && lowerText.includes('boat')) {
        candidate1 = 'Sony WH-1000XM5';
        candidate2 = 'Boat Airdopes 141';
      } else {
        const matches = mockProducts.filter((p) => lowerText.includes(p.name.toLowerCase()));
        if (matches.length >= 2) {
          candidate1 = matches[0];
          candidate2 = matches[1];
        } else {
          candidate1 = 'iPhone 15';
          candidate2 = 'Samsung Galaxy S24';
        }
      }

      const comparison = this.compareProducts([candidate1, candidate2]);
      if (comparison) {
        return {
          content: `Here is a comprehensive side-by-side comparison between **${comparison.products[0].name}** and **${comparison.products[1].name}**:`,
          type: 'comparison',
          metadata: comparison,
        };
      }
    }

    // B. Product Details Intent: "specs", "details of", "tell me about", "what is"
    if (
      text.includes('detail') ||
      text.includes('spec') ||
      text.includes('tell me about') ||
      text.includes('features of')
    ) {
      const found = mockProducts.find((p) => text.includes(p.name.toLowerCase()));
      const target = found || mockProducts[0]; // default to first product if query ambiguous

      return {
        content: `Here are the complete specifications, features, and pricing details for the **${target.name}**:`,
        type: 'product_detail',
        metadata: {
          product: target,
        },
      };
    }

    // C. Recommendation Intent: "recommend", "accessories", "pair with", "bought with"
    if (
      text.includes('recommend') ||
      text.includes('accessories') ||
      text.includes('suggest') ||
      text.includes('pair')
    ) {
      let targetProduct = mockProducts.find((p) => text.includes(p.name.toLowerCase()));
      if (!targetProduct) {
        targetProduct = mockProducts.find((p) => p.name === 'MacBook Air M3') || mockProducts[0];
      }

      const recommendations = this.recommendRelated(targetProduct);
      return {
        content: `Based on customer favorites and compatible accessories, here are the top recommended items to pair with your **${targetProduct.name}**:`,
        type: 'recommendations',
        metadata: {
          targetProduct,
          items: recommendations,
        },
      };
    }

    // D. Filtered Search Intent: price limits, category filters, keywords
    let maxPrice = Infinity;
    let minPrice = 0;
    let categorySlug = '';
    let inStockOnly = false;

    // Detect price: "under 70000" / "under 70k" / "below 50000"
    const priceMatch = text.match(/(under|below|less than)\s*(?:rs\.?|inr|₹)?\s*(\d+)(k)?/i);
    if (priceMatch) {
      let val = Number(priceMatch[2]);
      if (priceMatch[3] && priceMatch[3].toLowerCase() === 'k') {
        val *= 1000;
      }
      maxPrice = val;
    }

    // Detect categories
    if (text.includes('phone') || text.includes('mobile')) categorySlug = 'mobiles';
    else if (text.includes('laptop') || text.includes('macbook')) categorySlug = 'laptops';
    else if (text.includes('headphone') || text.includes('audio') || text.includes('earbud')) categorySlug = 'headphones';
    else if (text.includes('accessory') || text.includes('charger') || text.includes('keyboard')) categorySlug = 'accessories';
    else if (text.includes('tv') || text.includes('television')) categorySlug = 'televisions';

    if (text.includes('stock') || text.includes('available')) {
      inStockOnly = true;
    }

    // Perform filtered search
    const results = this.searchProducts({
      query: categorySlug ? '' : text.replace(/(search|find|show me|list|get)/gi, '').trim(),
      categorySlug,
      minPrice,
      maxPrice,
      inStockOnly,
    });

    if (results.length > 0) {
      const criteria = [];
      if (categorySlug) criteria.push(`Category: ${categorySlug}`);
      if (maxPrice !== Infinity) criteria.push(`Budget: up to ₹${maxPrice.toLocaleString('en-IN')}`);
      if (inStockOnly) criteria.push('In Stock Only');

      const filterSummary = criteria.length ? ` (${criteria.join(' • ')})` : '';

      return {
        content: `I found **${results.length} matching ${results.length === 1 ? 'product' : 'products'}** based on your criteria${filterSummary}:`,
        type: 'search_results',
        metadata: {
          products: results,
          filters: { query: text, categorySlug, maxPrice, inStockOnly },
        },
      };
    }

    // E. General Assistant Welcome / Help
    return {
      content: `I can help you shop across ProductX! Try asking me to:
- **Search with filters**: *"Find phones under ₹70,000"* or *"Show laptops in stock"*
- **Fetch full details**: *"Tell me about MacBook Air M3 specs"*
- **Compare products**: *"Compare iPhone 15 vs Samsung Galaxy S24"*
- **Recommend accessories**: *"What accessories should I buy for Sony WH-1000XM5?"*`,
      type: 'text',
      metadata: null,
    };
  },

  // ── 6. Conversation & Message Persistence (ai_conversations / ai_messages)
  getConversation() {
    try {
      const data = localStorage.getItem(CONVERSATION_KEY);
      return data ? JSON.parse(data) : { id: 1, title: 'Shopping Assistant', created_at: new Date().toISOString() };
    } catch {
      return { id: 1, title: 'Shopping Assistant', created_at: new Date().toISOString() };
    }
  },

  getMessages() {
    try {
      const data = localStorage.getItem(MESSAGES_KEY);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }

    // Default welcoming message
    return [
      {
        id: 1,
        conversation_id: 1,
        role: 'assistant',
        content: `👋 Hello! I am your **ProductX AI Shopping Assistant**.\n\nI can help you filter products, compare devices side-by-side, inspect full specifications, and recommend compatible accessories. What are you looking for today?`,
        type: 'text',
        created_at: new Date().toISOString(),
      },
    ];
  },

  saveMessages(messages) {
    try {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    } catch (err) {
      console.error('Failed to save AI messages to storage:', err);
    }
  },

  async fetchHistory() {
    const token = tokenStorage.getAccessToken();
    if (!token) return null;
    try {
      const response = await apiRequest('/ai/history');
      if (response?.success && response?.data?.messages?.length > 0) {
        return response.data.messages;
      }
    } catch (err) {
      console.warn('Could not fetch backend chat history:', err.message);
    }
    return null;
  },

  async clearHistory() {
    const token = tokenStorage.getAccessToken();
    if (token) {
      try {
        await apiRequest('/ai/history', { method: 'DELETE' });
      } catch (err) {
        console.warn('Failed to clear backend conversation history:', err.message);
      }
    }
    try {
      localStorage.removeItem(MESSAGES_KEY);
      localStorage.removeItem(CONVERSATION_KEY);
    } catch {
      // Ignore
    }
  },
};

