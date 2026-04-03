const categoryKeywords = {
  // Expense
  Food: ['zomato', 'swiggy', 'kfc', 'mcdonalds', 'restaurant', 'food', 'lunch', 'dinner', 'breakfast', 'pizza', 'burger'],
  Transport: ['uber', 'ola', 'rapido', 'train', 'bus', 'flight', 'petrol', 'fuel', 'metro', 'taxi', 'auto'],
  Shopping: ['amazon', 'flipkart', 'myntra', 'zara', 'h&m', 'clothing', 'shoes', 'electronics', 'grocery', 'bigbasket', 'blinkit'],
  Entertainment: ['netflix', 'prime', 'spotify', 'movie', 'pvr', 'inox', 'concert', 'gaming', 'steam'],
  Health: ['pharmacy', 'hospital', 'doctor', 'clinic', 'medicine', 'apollo', 'pharmeasy'],
  Bills: ['electricity', 'water', 'gas', 'internet', 'broadband', 'jio', 'airtel', 'recharge', 'wifi'],
  Rent: ['rent', 'landlord', 'pg', 'maintenance'],
  
  // Income
  Salary: ['salary', 'paycheck', 'employer', 'stipend', 'wages'],
  Freelance: ['fiverr', 'upwork', 'client', 'freelance', 'project'],
  Investment: ['dividend', 'interest', 'stocks', 'mutual fund', 'deposit'],
  Refund: ['refund', 'cashback', 'reversed'],
};

/**
 * Smart categorizer function
 * @param {string} note - The description/note of the transaction
 * @param {string} type - 'income' or 'expense' to help narrow down (optional)
 * @returns {string} - The detected category, or 'Other' if not found
 */
exports.smartCategorize = (note, type = 'expense') => {
  if (!note) return 'Other';
  
  const lowerNote = note.toLowerCase();
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    for (const keyword of keywords) {
      if (lowerNote.includes(keyword)) {
        return category;
      }
    }
  }
  
  return 'Other';
};
