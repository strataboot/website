try {
  const saved = localStorage.getItem("color-scheme");
  if (saved === "dark" || saved === "light") {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = saved;
  }
} catch (_) {}
