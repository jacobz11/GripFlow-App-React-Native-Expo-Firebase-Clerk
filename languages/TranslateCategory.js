export default function TranslateCategory({ category }) {
  const translations = {
    All: "הכל",
    Statics: "סטטי",
    Dynamics: "דינאמי",
    Basics: "בסיסי",
  };

  return translations[category] || category;
}
