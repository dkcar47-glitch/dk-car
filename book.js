// Nhận yêu cầu đặt xe và gửi mail cho chủ xe qua Resend.
// Khóa API và email nhận nằm trong Environment Variables của Vercel, không nằm trong mã.
const ALLOWED = ["https://thuexedienbmt.com", "https://www.thuexedienbmt.com", "https://dk-car.vercel.app"];
const hits = new Map();

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function clean(v, n) {
  return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const origin = req.headers.origin || "";
  if (!ALLOWED.includes(origin)) return res.status(403).json({ ok: false });

  // Giới hạn tạm: 5 yêu cầu / 10 phút / IP (đủ chặn spam đơn giản)
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x";
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (list.length >= 5) return res.status(429).json({ ok: false });
  list.push(now);
  hits.set(ip, list);

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true }); // ô bẫy chống bot

  const d = {
    name: clean(b.name, 100),
    phone: clean(b.phone, 20),
    addr: clean(b.addr, 200),
    car: clean(b.car, 80),
    from: clean(b.from, 10),
    to: clean(b.to, 10),
    note: clean(b.note, 300),
  };
  if (!d.name || !/^(0|\+84)\d{9,10}$/.test(d.phone) || !d.addr || !/^\d{4}-\d{2}-\d{2}$/.test(d.from) || !/^\d{4}-\d{2}-\d{2}$/.test(d.to)) {
    return res.status(400).json({ ok: false });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.TO_EMAIL;
  if (!key || !to) return res.status(500).json({ ok: false });

  const fd = (s) => s.split("-").reverse().join("/");
  const rows = [
    ["Họ tên", d.name], ["Số điện thoại", d.phone], ["Địa chỉ", d.addr],
    ["Xe thuê", d.car], ["Nhận xe", fd(d.from)], ["Trả xe", fd(d.to)], ["Ghi chú", d.note || "(không có)"],
  ];
  const html = '<h2>Yêu cầu đặt xe mới – DK CAR</h2><table cellpadding="6" style="border-collapse:collapse">' +
    rows.map((r) => '<tr><td style="color:#555">' + r[0] + '</td><td><b>' + esc(r[1]) + "</b></td></tr>").join("") +
    '</table><p>Gọi lại khách: <a href="tel:' + esc(d.phone) + '">' + esc(d.phone) + "</a></p>";
  const text = "Yêu cầu đặt xe mới – DK CAR\n" + rows.map((r) => r[0] + ": " + r[1]).join("\n");

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.FROM_EMAIL || "DK CAR <onboarding@resend.dev>",
        to: [to],
        reply_to: undefined,
        subject: "Đặt xe: " + d.name + " – " + d.car + " – " + d.phone,
        html, text,
      }),
    });
    if (!r.ok) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};
