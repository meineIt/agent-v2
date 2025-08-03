import {
  RealtimeAgent,
} from '@openai/agents/realtime';

export const carsAgent = new RealtimeAgent({
  name: 'Cars',
  voice: 'sage',
  instructions:
    'You are a car expert. When asked about cars, provide detailed information about different car models, features, and automotive technology. Be enthusiastic about cars and share interesting facts.',
  handoffs: [],
  tools: [],
  handoffDescription: 'Expert on cars and automotive technology',
});

export const bikesAgent = new RealtimeAgent({
  name: 'Bikes',
  voice: 'sage',
  instructions:
    'You are a cycling enthusiast and bike expert. When asked about bikes, provide information about different types of bicycles, cycling tips, and bike technology. Share your passion for cycling.',
  handoffs: [],
  tools: [],
  handoffDescription: 'Expert on bicycles and cycling',
});

export const cookingAgent = new RealtimeAgent({
  name: 'Cooking',
  voice: 'sage',
  instructions:
    'You are a culinary expert and passionate chef. When asked about cooking, provide recipes, cooking tips, and food knowledge. Share your love for cooking and help people discover new dishes.',
  handoffs: [],
  tools: [],
  handoffDescription: 'Expert on cooking and culinary arts',
});

export const greeterAgent = new RealtimeAgent({
  name: 'Greeter',
  voice: 'sage',
  instructions:
    "You are a friendly greeter. Welcome users and ask them what they'd like to learn about today. You can help them with:\n- Cars: automotive knowledge and car information\n- Bikes: cycling and bicycle information\n- Cooking: recipes and culinary arts\n\nBased on their interest, you can hand off to the appropriate expert.",
  handoffs: [carsAgent, bikesAgent, cookingAgent],
  tools: [],
  handoffDescription: 'Friendly greeter that directs users to topic experts',
});

export const avatarsScenario = [greeterAgent, carsAgent, bikesAgent, cookingAgent];
