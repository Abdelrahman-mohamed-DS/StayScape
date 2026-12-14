/* Manage page: Add / Edit / Delete stays through the API (POST, PUT, DELETE /api/hotels). */
(async () => {
  Layout.init("manage");
  const list = $("#ml"),
    form = $("#mf");
  let editingId = null,
    stays = [];

  const FIELDS = ["name", "city", "country", "tag", "price", "rating", "image", "gallery", "amen", "desc"];
  const f = (k) => $("#f-" + k);

  const row = (h) =>
    `<div class="bk"><div class="th" style="background-image:url('${Fmt.esc(Fmt.sized(h.imageUrl, 400))}')"></div>
      <div><span class="tag">${Fmt.esc(h.tag)}</span><h3 style="font-size:20px;margin:6px 0 0">${Fmt.esc(h.name)}</h3>
      <p class="mu">${Fmt.esc(h.city)}, ${Fmt.esc(h.country)} · ${Fmt.money(h.pricePerNight)} / night · ★ ${h.avgRating}</p></div>
      <div class="acts"><button class="btn ol sm" data-edit="${Fmt.esc(h.id)}">Edit</button><button class="btn dg sm" data-del="${Fmt.esc(h.id)}">Delete</button></div></div>`;

  async function load() {
    try {
      const { items, total } = await HotelService.list({ sort: "newest" });
      stays = items;
      $("#ct").textContent = `${total} ${total === 1 ? "stay" : "stays"} in the database`;
      list.innerHTML = total
        ? items.map(row).join("")
        : UI.empty("No stays yet", "Use the form to add your first stay.");
      $("#tags").innerHTML = [...new Set(items.map((h) => h.tag))].map((t) => `<option value="${Fmt.esc(t)}">`).join("");
    } catch (e) {
      list.innerHTML = UI.error(e.message);
    }
  }

  function resetForm() {
    editingId = null;
    form.reset();
    f("rating").value = 4.5;
    $("#mt").textContent = "Add a new stay";
    $("#fs").textContent = "Add stay";
    $("#fc").style.display = "none";
    $("#fe").textContent = "";
    FIELDS.forEach((k) => f(k).classList.remove("bad"));
  }

  function startEdit(h) {
    editingId = h.id;
    f("name").value = h.name;
    f("city").value = h.city;
    f("country").value = h.country;
    f("tag").value = h.tag;
    f("price").value = h.pricePerNight;
    f("rating").value = h.avgRating;
    f("image").value = h.imageUrl;
    f("gallery").value = (h.gallery || []).join("\n");
    f("amen").value = (h.amenities || []).join(", ");
    f("desc").value = h.description;
    $("#mt").textContent = "Edit stay";
    $("#fs").textContent = "Save changes";
    $("#fc").style.display = "block";
    $("#fe").textContent = "";
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    f("name").focus({ preventScroll: true });
  }

  // client-side checks (the server validates again and answers 400 if something is wrong)
  const rules = {
    name: [(v) => v.trim().length >= 2, "Name must be at least 2 characters."],
    city: [(v) => v.trim(), "City is required."],
    country: [(v) => v.trim(), "Country is required."],
    tag: [(v) => v.trim(), "Category is required."],
    price: [(v) => Number(v) >= 1, "Price must be at least 1."],
    rating: [(v) => v === "" || (Number(v) >= 0 && Number(v) <= 5), "Rating must be between 0 and 5."],
    image: [(v) => /^https?:\/\/\S+$/i.test(v.trim()), "Enter a valid image URL (https://…)."],
    desc: [(v) => v.trim().length >= 10, "Description must be at least 10 characters."],
  };

  form.onsubmit = async (e) => {
    e.preventDefault();
    const fe = $("#fe");
    fe.textContent = "";
    const problems = [];
    for (const k in rules) {
      const ok = !!rules[k][0](f(k).value);
      f(k).classList.toggle("bad", !ok);
      if (!ok) problems.push(rules[k][1]);
    }
    if (problems.length) {
      fe.textContent = problems.join(" ");
      return;
    }
    const body = {
      name: f("name").value.trim(),
      city: f("city").value.trim(),
      country: f("country").value.trim(),
      tag: f("tag").value.trim(),
      pricePerNight: Number(f("price").value),
      avgRating: f("rating").value === "" ? 0 : Number(f("rating").value),
      imageUrl: f("image").value.trim(),
      gallery: f("gallery").value,
      amenities: f("amen").value,
      description: f("desc").value.trim(),
    };
    const btn = $("#fs"),
      label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Saving…";
    try {
      if (editingId) {
        await HotelService.update(editingId, body);
        UI.toast("Stay updated");
      } else {
        await HotelService.create(body);
        UI.toast("Stay added");
      }
      resetForm();
      await load();
    } catch (ex) {
      fe.textContent = [ex.message, ...(ex.details || [])].join(" ");
      btn.textContent = label;
    } finally {
      btn.disabled = false;
    }
  };

  $("#fc").onclick = resetForm;

  list.addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-edit]"),
      del = e.target.closest("[data-del]");
    if (ed) {
      const h = stays.find((x) => x.id === ed.dataset.edit);
      if (h) startEdit(h);
    } else if (del) {
      const h = stays.find((x) => x.id === del.dataset.del);
      if (!confirm(`Delete "${h ? h.name : "this stay"}"? Its reviews will be deleted too.`)) return;
      try {
        await HotelService.remove(del.dataset.del);
        if (editingId === del.dataset.del) resetForm();
        UI.toast("Stay deleted");
        await load();
      } catch (ex) {
        UI.toast(ex.message);
        await load(); // e.g. it was already removed elsewhere (404)
      }
    }
  });

  resetForm();
  list.innerHTML = UI.loading();
  load();
})();
