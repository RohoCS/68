async function initAssignments() {
  const res = await fetch("/api/assignments/init", { method: "POST" });
  const data = await res.json();
  alert(data.message);
  location.reload();
}

async function boostScore() {
  const res = await fetch("/api/assignments/boost-score", { method: "PUT" });
  const data = await res.json();
  alert(data.message);
  location.reload();
}

async function deleteLowest() {
  if (confirm("Видалити студента з найнижчим балом?")) {
    const res = await fetch("/api/assignments/lowest", { method: "DELETE" });
    const data = await res.json();
    alert(data.message);
    location.reload();
  }
}
