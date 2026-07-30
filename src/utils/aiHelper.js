/**
 * Lightweight "AI/automation" helpers using keyword matching.
 * No external AI service calls - deterministic and free to run in tests.
 */

const CATEGORY_KEYWORDS = {
  Food: ['restaurant', 'cafe', 'coffee', 'grocery', 'food', 'swiggy', 'zomato', 'pizza'],
  Transport: ['uber', 'ola', 'taxi', 'fuel', 'petrol', 'diesel', 'metro', 'bus', 'flight'],
  Utilities: ['electricity', 'water bill', 'gas bill', 'internet', 'broadband', 'recharge'],
  Entertainment: ['movie', 'netflix', 'spotify', 'game', 'concert', 'prime video'],
  Shopping: ['amazon', 'flipkart', 'mall', 'clothing', 'shoes', 'myntra'],
  Health: ['pharmacy', 'hospital', 'doctor', 'medicine', 'clinic'],
  Rent: ['rent', 'lease'],
  Salary: ['salary', 'payroll', 'stipend'],
};

/**
 * Guess a category from a transaction description using simple keyword matching.
 * Falls back to "Other" when nothing matches.
 */
function suggestCategory(description = '') {
  const text = description.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => text.includes(kw))) {
      return category;
    }
  }
  return 'Other';
}

/**
 * Generate simple saving tips based on category spend distribution.
 * transactions: array of expense transactions only.
 */
function generateSavingTips(transactions) {
  const byCategory = {};
  let totalExpense = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amount;
    totalExpense += tx.amount;
  }

  if (totalExpense === 0) {
    return ['Not enough expense data yet to generate saving tips.'];
  }

  const tips = [];
  for (const [category, amount] of Object.entries(byCategory)) {
    const share = amount / totalExpense;
    if (share >= 0.3) {
      tips.push(
        `${category} makes up ${(share * 100).toFixed(0)}% of your spending. Consider setting a monthly cap for this category.`
      );
    }
  }

  if (tips.length === 0) {
    tips.push('Your spending is well distributed across categories. Keep it up!');
  }

  return tips;
}

module.exports = { suggestCategory, generateSavingTips, CATEGORY_KEYWORDS };
