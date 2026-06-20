export interface Topic {
  id: string;
  title: string;
  emoji: string;
  overview: string;
  keyFacts: string[];
  tips: string[];
  didYouKnow: string;
  avoid?: string[];
  include?: string[];
}

export const topics: Topic[] = [
  {
    id: 'what-is-dash',
    title: 'What is the DASH Diet?',
    emoji: '🫀',
    overview:
      'DASH stands for Dietary Approaches to Stop Hypertension. Developed through NIH-funded research in the 1990s, it is consistently ranked as one of the healthiest overall dietary patterns in the world. The DASH diet emphasizes whole foods that are naturally rich in potassium, calcium, magnesium, and fiber — nutrients that work together to lower blood pressure and protect cardiovascular health.',
    keyFacts: [
      'DASH can lower systolic blood pressure by 8–14 mmHg in people with hypertension.',
      'Two versions exist: standard (≤2300mg sodium/day) and strict (≤1500mg/day).',
      'The diet is endorsed by the American Heart Association, the NIH, and the USDA.',
      'It reduces risk of heart disease, stroke, kidney disease, and type 2 diabetes.',
      'Most people see measurable blood pressure improvements within 2 weeks.',
    ],
    tips: [
      'Start by swapping one processed food per day for a whole-food alternative.',
      'Track sodium for the first two weeks — most people are surprised how much they consume.',
      'The DASH diet is not a short-term "diet" — it is a permanent eating pattern.',
    ],
    didYouKnow:
      'The original DASH trial showed that the diet lowered blood pressure as much as many blood pressure medications — without any drugs.',
  },
  {
    id: 'foods-to-eat',
    title: 'Foods to Eat',
    emoji: '🥦',
    overview:
      'The DASH diet is built around nutrient-dense whole foods. The goal is to maximize your intake of potassium, calcium, magnesium, and fiber while minimizing sodium and saturated fat. These food groups form the foundation of the diet.',
    keyFacts: [
      'Fruits & vegetables: 8–10 servings per day — the most important pillar.',
      'Whole grains: 6–8 servings per day (oats, brown rice, quinoa, whole wheat).',
      'Low-fat dairy: 2–3 servings per day (excellent calcium and magnesium source).',
      'Lean proteins: poultry, fish, beans, and legumes.',
      'Nuts & seeds: 4–5 servings per week (almonds, walnuts, sunflower seeds).',
    ],
    include: [
      'Leafy greens (spinach, kale) — high in potassium and magnesium',
      'Berries — antioxidant-rich and low in sodium',
      'Bananas, sweet potatoes, avocado — potassium powerhouses',
      'Salmon, mackerel — heart-healthy omega-3 fats',
      'Beans and lentils — fiber, potassium, and plant protein',
      'Low-fat yogurt — calcium and potassium',
      'Oats — soluble fiber that lowers cholesterol',
    ],
    tips: [
      'Aim to fill half your plate with vegetables or fruit at every meal.',
      'Frozen vegetables are just as nutritious as fresh and often lower in sodium.',
      'Beans can replace meat in many recipes — reducing saturated fat while adding fiber.',
    ],
    didYouKnow:
      'A single baked sweet potato contains over 900mg of potassium — nearly 20% of your DASH daily target.',
  },
  {
    id: 'foods-to-limit',
    title: 'Foods to Limit',
    emoji: '🚫',
    overview:
      'DASH is not about strict elimination — it is about balance and crowd-out. The diet limits foods that are high in sodium, saturated fat, and added sugars, as these contribute to hypertension, inflammation, and cardiovascular disease. Understanding what to limit (and why) makes it much easier to make better choices.',
    keyFacts: [
      'Sodium target: ≤2300mg/day standard, ≤1500mg/day for strict DASH.',
      'Saturated fat target: ≤6% of total calories.',
      'Added sugars: ≤5 servings of sweets per week.',
      'Red meat: limit to small amounts, lean cuts only.',
      'Full-fat dairy contributes significant saturated fat — choose low-fat versions.',
    ],
    avoid: [
      'Processed meats (bacon, deli meats, hot dogs) — extremely high in sodium',
      'Canned soups — a single can can have 800–1200mg sodium',
      'Fast food and restaurant meals — often contain 2000mg+ sodium per item',
      'Pickled foods — brined in salt',
      'Salty snacks (chips, pretzels, crackers)',
      'Full-fat cheeses — high in saturated fat and sodium',
      'Sugary beverages and desserts',
    ],
    tips: [
      'Look for "no salt added" versions of canned tomatoes, beans, and broth.',
      'When dining out, ask for sauces and dressings on the side.',
      'Cooking at home is the single most effective way to control sodium.',
    ],
    didYouKnow:
      '77% of dietary sodium comes from processed and restaurant foods — not the salt shaker at the table.',
  },
  {
    id: 'sodium',
    title: 'Understanding Sodium',
    emoji: '🧂',
    overview:
      'Sodium is the central concern of the DASH diet. It causes the body to retain water, increasing blood volume and putting extra pressure on blood vessel walls. Even modest sodium reductions produce meaningful blood pressure improvements. Learning to identify hidden sodium in foods is one of the most important DASH skills.',
    keyFacts: [
      'The average American consumes 3,400mg of sodium per day — nearly 50% above the DASH limit.',
      'Reducing sodium by 1,000mg/day lowers systolic blood pressure by 5–6 mmHg on average.',
      'Salt-sensitivity increases with age — the same sodium intake raises BP more in older adults.',
      '1 teaspoon of table salt = 2,325mg sodium.',
      'Many foods taste "not salty" but are high in sodium (bread, breakfast cereal, pasta sauce).',
    ],
    tips: [
      'Read nutrition labels — compare sodium per serving across similar products.',
      'Cook with herbs, citrus, vinegar, and spices instead of salt.',
      'Rinse canned beans and vegetables to remove 40% of their sodium.',
      'Set a daily sodium budget and track it for at least 2 weeks to build awareness.',
      'Taste food before adding salt — most people add it out of habit, not need.',
    ],
    didYouKnow:
      'Your taste buds adapt to lower sodium levels within 8–12 weeks. Food that tastes bland at first will taste normal — and then salty food will taste unpleasant.',
  },
  {
    id: 'potassium',
    title: 'Potassium & Blood Pressure',
    emoji: '⚡',
    overview:
      'Potassium is sodium\'s natural counterbalance in the body. It helps kidneys excrete excess sodium, relaxes blood vessel walls, and reduces the cardiovascular impact of sodium intake. Most Americans are chronically low in potassium because diets are low in fruits and vegetables — exactly what DASH addresses.',
    keyFacts: [
      'DASH target: ≥4700mg potassium per day.',
      'The average American consumes only ~2600mg/day — well below target.',
      'A high potassium intake can blunt the blood pressure effect of sodium by up to 30%.',
      'Potassium is found almost exclusively in whole foods — it\'s stripped in food processing.',
      'People with kidney disease should consult a doctor before increasing potassium.',
    ],
    include: [
      'Sweet potato (952mg per medium) — among the highest sources',
      'Avocado (975mg per cup)',
      'Spinach (839mg per cup cooked)',
      'Salmon (534mg per 3oz)',
      'White beans (1189mg per cup)',
      'Banana (422mg per medium)',
      'Yogurt (573mg per cup)',
    ],
    tips: [
      'Eat 8–10 servings of fruits and vegetables daily and potassium takes care of itself.',
      'Don\'t rely on potassium supplements — they are poorly absorbed compared to food sources.',
    ],
    didYouKnow:
      'One cup of cooked white beans delivers 1189mg of potassium — 25% of your daily DASH target in a single serving.',
  },
  {
    id: 'meal-planning',
    title: 'Meal Planning Tips',
    emoji: '📋',
    overview:
      'Successful DASH eating is about building systems, not willpower. Meal planning — even loosely — dramatically increases adherence and reduces the likelihood of falling back on high-sodium convenience foods when you\'re hungry and busy.',
    keyFacts: [
      'People who plan meals in advance consume significantly more fruits and vegetables.',
      'Batch cooking 2–3 times per week is more sustainable than cooking every day.',
      'A well-stocked DASH pantry makes compliant eating the path of least resistance.',
      'Breakfast is the easiest meal to standardize — pick 2–3 DASH breakfasts and rotate.',
    ],
    tips: [
      'Stock your pantry: dried or no-salt-added canned beans, whole grains, no-salt-added canned tomatoes, olive oil, vinegars, and a wide range of spices.',
      'Prep a big batch of grains (quinoa, brown rice) at the start of the week.',
      'Make a large pot of beans or lentil soup — freezes well and is a DASH powerhouse.',
      'Keep cut vegetables in the fridge — people eat what is visible and convenient.',
      'Use a simple weekly template: 2 fish nights, 2 bean/legume nights, 2 poultry nights, 1 flex.',
    ],
    didYouKnow:
      'Simply adding 2 servings of vegetables per day and 1 serving of fruit is enough to produce measurable blood pressure reductions in most people.',
  },
  {
    id: 'nutrition-labels',
    title: 'Reading Nutrition Labels',
    emoji: '🔍',
    overview:
      'Nutrition labels are your most powerful tool for managing sodium on the DASH diet. Once you learn to quickly scan labels for the key DASH nutrients, grocery shopping becomes much more intentional.',
    keyFacts: [
      'Always check sodium per serving — and check the serving size first.',
      'Daily Value (DV%) is based on 2300mg sodium/day — align with your DASH target.',
      'Low sodium = ≤140mg per serving. Very low sodium = ≤35mg. Sodium-free = <5mg.',
      '"Reduced sodium" means 25% less than the original — which can still be high.',
      'Ingredients are listed in order by weight — sodium appears early in high-sodium foods.',
    ],
    tips: [
      'When comparing similar products, check sodium and potassium per serving side-by-side.',
      'A food with >20% DV sodium per serving is high — look for alternatives.',
      'Fiber content is a quick proxy for food quality — higher fiber = more whole food.',
      'Scan for potassium on the label — many manufacturers now include it.',
    ],
    didYouKnow:
      'The FDA updated the Nutrition Facts label in 2020 to require potassium disclosure — because the nutrient is so important for cardiovascular health.',
  },
  {
    id: 'dining-out',
    title: 'Dining Out on DASH',
    emoji: '🍽️',
    overview:
      'Restaurant meals average 3,000–4,000mg of sodium — one to two days\' worth of sodium in a single sitting. Dining out while following DASH requires strategies that reduce sodium without making every meal a negotiation.',
    keyFacts: [
      'A typical restaurant entrée contains 1,000–2,500mg of sodium.',
      'Sauces, dressings, and condiments are major hidden sodium sources.',
      'Ethnic cuisines vary widely: Japanese (soy sauce heavy) and Chinese (very high sodium) vs. Mediterranean (naturally DASH-friendly).',
    ],
    tips: [
      'Request sauces and dressings on the side — use them sparingly.',
      'Ask for grilled, steamed, or baked preparations instead of fried or sautéed.',
      'Choose dishes built around vegetables, fish, or legumes.',
      'Mediterranean, Greek, and Indian (daal, vegetable dishes) restaurants offer the best DASH-friendly options.',
      'Split an entrée or eat a half portion — restaurant portions are often 2–3 servings.',
      'Drink water instead of salty cocktail mixes or alcohol (which raises blood pressure).',
    ],
    didYouKnow:
      'The words "light," "healthy," and "fresh" on a menu have no regulated sodium meaning. A "fresh" grilled chicken sandwich can contain 1,500mg of sodium.',
  },
  {
    id: 'dash-weight-loss',
    title: 'DASH Diet & Weight Loss',
    emoji: '⚖️',
    overview:
      'While DASH was designed for blood pressure control, not weight loss, most people do lose weight on it — because the diet naturally displaces calorie-dense processed foods with high-volume, high-fiber whole foods. DASH is not a calorie-restriction diet, but it is calorie-conscious by design.',
    keyFacts: [
      'The DASH diet consistently produces modest, sustainable weight loss of 5–10 lbs over 6–12 months.',
      'High fiber intake from the diet increases satiety — reducing overall calorie intake naturally.',
      'Studies show DASH reduces visceral (abdominal) fat, which is the most dangerous type metabolically.',
      'Combining DASH with a calorie deficit of 500 kcal/day accelerates weight loss significantly.',
    ],
    tips: [
      'Don\'t add calorie restriction at the same time you\'re adopting DASH — change one thing at a time.',
      'Focus on food quality first; weight loss often follows naturally over 2–3 months.',
      'Track your weight weekly (not daily) to see meaningful trends.',
      'Protein is satisfying — lean protein at every meal reduces overall hunger.',
    ],
    didYouKnow:
      'A 10 lb weight loss reduces systolic blood pressure by 5–20 mmHg — comparable to the effect of adding the DASH diet itself. The combination is synergistic.',
  },
  {
    id: 'long-term-success',
    title: 'Long-Term Success',
    emoji: '🏆',
    overview:
      'The biggest predictor of long-term DASH success is not motivation — it is the design of your environment and routines. People who automate healthy defaults (a stocked DASH pantry, meal prep habits, low-sodium cooking skills) are far more successful than those who rely on daily willpower.',
    keyFacts: [
      'Research shows that dietary habits become automatic after approximately 66 days of consistent practice.',
      'Tracking what you eat — even loosely — doubles the likelihood of dietary adherence.',
      'Social support significantly improves long-term adherence.',
      'People who set specific, measurable goals (e.g., "eat 3 servings of vegetables at dinner") do better than those with vague intentions.',
    ],
    tips: [
      'Build a "DASH default" for each meal slot — breakfast, lunch, dinner, snacks.',
      'Keep high-sodium foods out of the house — don\'t rely on willpower at 10pm.',
      'Celebrate consistency, not perfection. An 80% adherent DASH diet produces most of the benefit.',
      'Revisit your personalized advice weekly — your patterns change over time.',
      'Track your blood pressure monthly if you have hypertension — the data is motivating.',
    ],
    didYouKnow:
      'Even partial DASH adherence — eating 60–70% DASH-compliant — has been shown to reduce cardiovascular disease risk by 20% compared to a typical Western diet.',
  },
];
