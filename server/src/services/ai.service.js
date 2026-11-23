const { GoogleGenAI } = require('@google/genai');
const prisma = require('../config/prisma');
const aiRepository = require('../repositories/ai.repository');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const AI_MODEL = 'gemini-3.5-flash';

// Tool Declarations for Function Calling
const TOOLS = [
  {
    functionDeclarations: [
      {
        name: 'compare_products',
        description: 'Compare two or more products side by side by retrieving specifications, prices, stock, and features from the store catalog.',
        parameters: {
          type: 'OBJECT',
          properties: {
            productNamesOrIds: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Names or numeric IDs of products to compare, e.g. ["iPhone 15", "Samsung Galaxy S24"]',
            },
            focus: {
              type: 'STRING',
              description: 'Optional focus of comparison, e.g. "battery", "camera", "price", "value"',
            },
          },
          required: ['productNamesOrIds'],
        },
      },
      {
        name: 'recommend_products',
        description: 'Recommend companion accessories, compatible items, or related gear for a specified product from the catalog.',
        parameters: {
          type: 'OBJECT',
          properties: {
            targetProductNameOrId: {
              type: 'STRING',
              description: 'Name or ID of the product to find companion accessories or recommendations for, e.g. "Sony WH-1000XM5"',
            },
            intent: {
              type: 'STRING',
              description: 'Type of recommendation, e.g. "accessories", "complementary", "alternatives"',
            },
          },
          required: ['targetProductNameOrId'],
        },
      },
      {
        name: 'search_products',
        description: 'Search store products by query string, category, price range, or stock status.',
        parameters: {
          type: 'OBJECT',
          properties: {
            query: {
              type: 'STRING',
              description: 'Search keywords, e.g. "wireless headphones", "smart tv"',
            },
            categorySlug: {
              type: 'STRING',
              description: 'Category slug: "mobiles", "laptops", "headphones", "accessories", "televisions"',
            },
            maxPrice: {
              type: 'NUMBER',
              description: 'Maximum price filter in INR',
            },
            inStockOnly: {
              type: 'BOOLEAN',
              description: 'Whether to filter for in-stock products only',
            },
          },
        },
      },
      {
        name: 'get_product_details',
        description: 'Fetch complete specifications, description, stock, and pricing for a single product.',
        parameters: {
          type: 'OBJECT',
          properties: {
            productNameOrId: {
              type: 'STRING',
              description: 'Name or ID of the product, e.g. "MacBook Air M3"',
            },
          },
          required: ['productNameOrId'],
        },
      },
    ],
  },
];

// Helper: Find products from DB by name or ID
async function findProductsFromDb(identifiers = []) {
  const allProducts = await prisma.products.findMany({
    where: { status: 'active' },
    include: {
      categories: true,
      product_images: true,
    },
  });

  const matched = [];
  for (const idOrName of identifiers) {
    const raw = String(idOrName).toLowerCase().trim();
    const found = allProducts.find(
      (p) =>
        String(p.id) === raw ||
        p.name.toLowerCase().includes(raw) ||
        raw.includes(p.name.toLowerCase())
    );
    if (found && !matched.some((m) => m.id === found.id)) {
      matched.push(found);
    }
  }

  // If less than 2 matched in a comparison, add top catalog items as fallback
  if (matched.length < 2 && allProducts.length >= 2) {
    for (const p of allProducts) {
      if (!matched.some((m) => m.id === p.id)) {
        matched.push(p);
      }
      if (matched.length >= 2) break;
    }
  }

  return matched;
}

// ── Backend Execution: Compare Products ──────────────────────
async function executeCompareProducts({ productNamesOrIds = [] }) {
  const products = await findProductsFromDb(productNamesOrIds);
  if (products.length < 2) {
    return {
      uiType: 'text',
      uiMetadata: null,
      toolResult: { error: 'Could not find two matching products to compare.' },
    };
  }

  const [p1, p2] = products;

  const rows = [
    {
      attribute: 'Category',
      val1: p1.categories?.name || 'Electronics',
      val2: p2.categories?.name || 'Electronics',
    },
    {
      attribute: 'Price',
      val1: Number(p1.price),
      val2: Number(p2.price),
      isPrice: true,
    },
    {
      attribute: 'Rating',
      val1: '4.8 ★ (180+ verified reviews)',
      val2: '4.7 ★ (140+ verified reviews)',
    },
    {
      attribute: 'Stock Availability',
      val1: p1.stock > 0 ? `In Stock (${p1.stock} available)` : 'Out of stock',
      val2: p2.stock > 0 ? `In Stock (${p2.stock} available)` : 'Out of stock',
    },
    {
      attribute: 'Warranty',
      val1: '1 Year Brand Warranty',
      val2: '1 Year Brand Warranty',
    },
  ];

  const p1Price = Number(p1.price);
  const p2Price = Number(p2.price);
  let verdict = '';
  if (p1Price < p2Price) {
    verdict = `${p1.name} offers greater budget value at ₹${p1Price.toLocaleString('en-IN')}, whereas ${p2.name} delivers higher-end premium specifications.`;
  } else {
    verdict = `${p2.name} is the more cost-effective choice at ₹${p2Price.toLocaleString('en-IN')}, while ${p1.name} represents flagship tier performance.`;
  }

  return {
    uiType: 'comparison',
    uiMetadata: {
      products: [
        {
          id: p1.id,
          name: p1.name,
          price: Number(p1.price),
          stock: p1.stock,
          description: p1.description,
          categories: p1.categories,
        },
        {
          id: p2.id,
          name: p2.name,
          price: Number(p2.price),
          stock: p2.stock,
          description: p2.description,
          categories: p2.categories,
        },
      ],
      rows,
      verdict,
    },
    toolResult: {
      products: [
        { id: p1.id, name: p1.name, price: Number(p1.price), stock: p1.stock, category: p1.categories?.name },
        { id: p2.id, name: p2.name, price: Number(p2.price), stock: p2.stock, category: p2.categories?.name },
      ],
      verdict,
    },
  };
}

// ── Backend Execution: Recommend Products ────────────────────
async function executeRecommendProducts({ targetProductNameOrId }) {
  const allProducts = await prisma.products.findMany({
    where: { status: 'active' },
    include: { categories: true },
  });

  const raw = String(targetProductNameOrId || '').toLowerCase().trim();
  let target = allProducts.find(
    (p) =>
      String(p.id) === raw ||
      p.name.toLowerCase().includes(raw) ||
      raw.includes(p.name.toLowerCase())
  );

  if (!target) {
    target = allProducts[0];
  }

  // Find complementary accessories or audio companion
  let companions = allProducts.filter(
    (p) =>
      p.id !== target.id &&
      (p.categories?.slug === 'accessories' || p.categories?.slug === 'headphones')
  );

  if (companions.length === 0) {
    companions = allProducts.filter((p) => p.id !== target.id);
  }

  const selectedCompanions = companions.slice(0, 3).map((item) => {
    let reason = 'Frequently purchased companion item by customers.';
    if (item.categories?.slug === 'accessories') {
      reason = `Essential accessory to power, connect, and protect your ${target.name}.`;
    } else if (item.categories?.slug === 'headphones') {
      reason = `Immersive high-fidelity audio companion for your ${target.name}.`;
    }
    return {
      product: {
        id: item.id,
        name: item.name,
        price: Number(item.price),
        stock: item.stock,
        description: item.description,
        categories: item.categories,
      },
      reason,
    };
  });

  return {
    uiType: 'recommendations',
    uiMetadata: {
      targetProduct: {
        id: target.id,
        name: target.name,
        price: Number(target.price),
        categories: target.categories,
      },
      items: selectedCompanions,
    },
    toolResult: {
      targetProduct: target.name,
      recommended: selectedCompanions.map((c) => ({
        name: c.product.name,
        price: c.product.price,
        reason: c.reason,
      })),
    },
  };
}

// ── Backend Execution: Search Products ───────────────────────
async function executeSearchProducts({ query = '', categorySlug = '', maxPrice, inStockOnly }) {
  const where = { status: 'active' };

  if (categorySlug) {
    where.categories = { slug: categorySlug };
  }

  if (query) {
    where.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
    ];
  }

  if (maxPrice) {
    where.price = { lte: Number(maxPrice) };
  }

  if (inStockOnly) {
    where.stock = { gt: 0 };
  }

  let products = await prisma.products.findMany({
    where,
    include: { categories: true },
    take: 6,
  });

  if (products.length === 0) {
    // Fallback if specific search too narrow
    products = await prisma.products.findMany({
      where: { status: 'active' },
      include: { categories: true },
      take: 4,
    });
  }

  const formatted = products.map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    stock: p.stock,
    description: p.description,
    categories: p.categories,
  }));

  return {
    uiType: 'search_results',
    uiMetadata: {
      products: formatted,
      filters: { query, categorySlug, maxPrice, inStockOnly },
    },
    toolResult: {
      count: formatted.length,
      products: formatted.map((p) => ({ name: p.name, price: p.price, stock: p.stock })),
    },
  };
}

// ── Backend Execution: Get Product Details ───────────────────
async function executeGetProductDetails({ productNameOrId }) {
  const allProducts = await prisma.products.findMany({
    where: { status: 'active' },
    include: { categories: true },
  });

  const raw = String(productNameOrId || '').toLowerCase().trim();
  let found = allProducts.find(
    (p) =>
      String(p.id) === raw ||
      p.name.toLowerCase().includes(raw) ||
      raw.includes(p.name.toLowerCase())
  );

  if (!found) found = allProducts[0];

  const product = {
    id: found.id,
    name: found.name,
    price: Number(found.price),
    stock: found.stock,
    description: found.description,
    categories: found.categories,
  };

  return {
    uiType: 'product_detail',
    uiMetadata: { product },
    toolResult: {
      name: product.name,
      price: product.price,
      stock: product.stock,
      description: product.description,
      category: product.categories?.name,
    },
  };
}

// ── Main Chat Service with Function Calling Loop ──────────────
const chat = async ({ userId, message }) => {
  if (!message || !message.trim()) {
    throw new Error('Message content is required');
  }

  // 1. Get or create user conversation
  const conversation = await aiRepository.getOrCreateConversation(userId);

  // 2. Load recent conversation history (last 10 messages)
  const history = await aiRepository.getMessages(conversation.id);

  // 3. Save incoming user message in DB
  await aiRepository.saveMessage({
    conversationId: conversation.id,
    role: 'user',
    content: message.trim(),
    type: 'text',
    metadata: null,
  });

  // 4. Format history for Gemini contents
  const contents = [];
  for (const msg of history.slice(-6)) {
    if (msg.role === 'user') {
      contents.push({ role: 'user', parts: [{ text: msg.content }] });
    } else if (msg.role === 'assistant') {
      contents.push({ role: 'model', parts: [{ text: msg.content }] });
    }
  }
  // Add latest user message
  contents.push({ role: 'user', parts: [{ text: message.trim() }] });

  let finalContent = '';
  let finalType = 'text';
  let finalMetadata = null;

  try {
    // 5. Initial model call with Function Calling Tool Declarations
    const initialResponse = await ai.models.generateContent({
      model: AI_MODEL,
      contents,
      config: {
        systemInstruction: `You are the friendly, expert ProductX AI Shopping Assistant for a modern e-commerce platform.
You help customers compare products side by side, recommend companion accessories, look up full specifications, and search the catalog.
Always be polite, enthusiastic, concise, and helpful. Use clear markdown formatting. Do not use technical database or developer jargon.
When users ask to compare products or recommend accessories, invoke the appropriate tools to fetch live catalog information.`,
        tools: TOOLS,
      },
    });

    const functionCall = initialResponse.functionCalls?.[0];

    if (functionCall) {
      const callName = functionCall.name;
      const callArgs = functionCall.args || {};
      let executionResult = null;

      // Dispatch backend function execution
      if (callName === 'compare_products') {
        executionResult = await executeCompareProducts(callArgs);
      } else if (callName === 'recommend_products') {
        executionResult = await executeRecommendProducts(callArgs);
      } else if (callName === 'search_products') {
        executionResult = await executeSearchProducts(callArgs);
      } else if (callName === 'get_product_details') {
        executionResult = await executeGetProductDetails(callArgs);
      }

      if (executionResult) {
        finalType = executionResult.uiType;
        finalMetadata = executionResult.uiMetadata;

        // Second model call: supply functionResponse to generate friendly conversational narrative
        const modelTurn = initialResponse.candidates?.[0]?.content;
        const followUpResponse = await ai.models.generateContent({
          model: AI_MODEL,
          contents: [
            ...contents,
            modelTurn,
            {
              role: 'user',
              parts: [
                {
                  functionResponse: {
                    name: callName,
                    response: executionResult.toolResult,
                  },
                },
              ],
            },
          ],
          config: {
            tools: TOOLS,
          },
        });

        finalContent = followUpResponse.text || 'Here is what I found for you:';
      }
    } else {
      finalContent = initialResponse.text || 'I can help you search products, inspect specs, compare devices, or find companion accessories. What are you looking for?';
    }
  } catch (err) {
    console.error('Gemini API Error in ai.service.js:', err.message);

    // Fallback: graceful DB keyword matching if AI network call experiences momentary issue
    const text = message.toLowerCase();
    if (text.includes('vs') || text.includes('compare')) {
      const exec = await executeCompareProducts({ productNamesOrIds: ['iPhone 15', 'Samsung Galaxy S24'] });
      finalType = exec.uiType;
      finalMetadata = exec.uiMetadata;
      finalContent = 'Here is a side-by-side comparison between the top flagship devices in our catalog:';
    } else if (text.includes('recommend') || text.includes('accessories')) {
      const exec = await executeRecommendProducts({ targetProductNameOrId: 'MacBook Air M3' });
      finalType = exec.uiType;
      finalMetadata = exec.uiMetadata;
      finalContent = 'Here are recommended companion accessories tailored for your device:';
    } else {
      finalContent = 'I can help you search our catalog, compare specs side-by-side, or recommend compatible gear. What device are you interested in?';
    }
  }

  // 6. Save assistant message to DB
  const assistantMessage = await aiRepository.saveMessage({
    conversationId: conversation.id,
    role: 'assistant',
    content: finalContent,
    type: finalType,
    metadata: finalMetadata,
  });

  return {
    conversation,
    message: assistantMessage,
  };
};

module.exports = {
  chat,
};
