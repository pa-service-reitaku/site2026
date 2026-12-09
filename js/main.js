document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");

  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "メニューを開く");
      navigation.classList.remove("is-open");
    };

    menuButton.addEventListener("click", () => {
      const willOpen = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(willOpen));
      menuButton.setAttribute("aria-label", willOpen ? "メニューを閉じる" : "メニューを開く");
      navigation.classList.toggle("is-open", willOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const timeline = document.querySelector("#works-timeline");
  const filters = document.querySelector("#year-filters");

  if (timeline && filters && Array.isArray(window.WORKS_DATA)) {
    const works = window.WORKS_DATA.slice().sort((first, second) => second.date.localeCompare(first.date));
    const years = [...new Set(works.map((work) => work.date.slice(0, 4)))].sort().reverse();
    const groups = new Map();

    works.forEach((work) => {
      const year = work.date.slice(0, 4);
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year).push(work);
    });

    filters.innerHTML = ["すべて", ...years.map((year) => `${year}年度`)]
      .map((label, index) => `
        <button
          class="year-filter${index === 0 ? " is-active" : ""}"
          type="button"
          data-year="${index === 0 ? "all" : years[index - 1]}"
          aria-pressed="${index === 0}"
        >${label}</button>
      `)
      .join("");

    timeline.innerHTML = [...groups.entries()].map(([year, entries]) => `
      <section class="year-group" data-year-group="${year}">
        <h2>${year}<span>年度</span></h2>
        <div class="year-items">
          ${entries.map((work) => {
            const dateText = formatDate(work.date);
            const links = Array.isArray(work.links)
              ? work.links.filter((link) =>
                  typeof link.url === "string" && /^https?:\/\//i.test(link.url.trim())
                )
              : typeof work.url === "string" && /^https?:\/\//i.test(work.url.trim())
                ? [{ label: "関連リンク", url: work.url.trim() }]
              : [];
            const hasLink = links.length > 0;
            const linkList = hasLink
              ? `<ul class="work-links">${links.map((link) => `
                <li>
                    <a class="work-link" href="${escapeAttribute(link.url.trim())}" target="_blank" rel="noopener noreferrer">
                      ${escapeHtml(link.label)} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                `).join("")}</ul>`
              : "";
            const note = work.note
              ? `<p class="work-note">${escapeHtml(work.note)}</p>`
              : "";

            return `
              <article class="work-item${hasLink ? " is-linked" : ""}">
                <time datetime="${escapeAttribute(work.date)}">${escapeHtml(dateText)}</time>
                <h3>${escapeHtml(work.title)}</h3>
                ${note}
                ${linkList}
              </article>
            `;
          }).join("")}
        </div>
      </section>
    `).join("");

    filters.querySelectorAll(".year-filter").forEach((button) => {
      button.addEventListener("click", () => {
        const selectedYear = button.dataset.year;

        filters.querySelectorAll(".year-filter").forEach((filter) => {
          const isSelected = filter === button;
          filter.classList.toggle("is-active", isSelected);
          filter.setAttribute("aria-pressed", String(isSelected));
        });

        timeline.querySelectorAll("[data-year-group]").forEach((group) => {
          group.hidden = selectedYear !== "all" && group.dataset.yearGroup !== selectedYear;
        });
      });
    });
  }

  const emailAddress = "pa.service.reitaku@gmail.com";
  const ccAddress = "so_takeshi@reitaku-u.ac.jp,a240868a@reitaku.jp";
  const subjects = {
    request: "【PAお問合せ】イベント支援の依頼",
    join: "【PAお問合せ】麗澤PAサービス活動への参加希望",
  };
  const bodies = {
    request: [
      "麗澤PAサービス ご担当者様",
      "",
      "イベント支援について、相談・依頼を希望します。",
      "",
      "団体名・主催者名：",
      "ご担当者氏名・連絡先：",
      "イベント名：",
      "開催日時（リハーサル含む）：",
      "開催場所：",
      "希望するサポート内容（音響 / 配信 / 撮影・編集 / 機材貸し出し / 未定）：",
      "その他・ご相談事項：",
      "",
    ].join("\n"),
    join: [
      "麗澤PAサービス ご担当者様",
      "",
      "麗澤PAサービスの活動に興味があり、見学・参加を希望します。",
      "",
      "氏名：",
      "学部・学年：",
      "学籍番号：",
      "興味のある分野（音響 / 配信 / 撮影・編集 / すべて）：",
      "質問・メッセージ：",
      "",
    ].join("\n"),
  };

  document.querySelectorAll("[data-mail]").forEach((link) => {
    const type = link.dataset.mail;
    const query = new URLSearchParams({
      cc: ccAddress,
      subject: subjects[type],
      body: bodies[type],
    });
    link.href = `mailto:${emailAddress}?${query.toString()}`;
  });

  const copyButton = document.querySelector("#copy-email");
  const copyStatus = document.querySelector("#copy-status");

  if (copyButton && copyStatus) {
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
        copyStatus.textContent = "宛先をコピーしました。";
      } catch {
        copyStatus.textContent = `宛先：${emailAddress}`;
      }
    });
  }
});

function formatDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}
