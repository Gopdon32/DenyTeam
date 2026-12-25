/*
 * DenyTeam blog: list + reader + publish form.
 *
 * Everything runs on GitHub: posts are Markdown files in content/blog/,
 * the form commits them through the GitHub Contents API with the owner's
 * fine-grained token, and the existing GitHub Actions workflow
 * (.github/workflows/generate-index.yml) regenerates data/projects.json.
 * No server, no database.
 */
(function () {
  "use strict";

  var GH = {
    owner: "Gopdon32",
    repo: "DenyTeam",
    branch: "main",
    api: "https://api.github.com",
  };

  var LANGS = ["ua", "en", "de"];
  var LANG_CYCLE = { ua: "en", en: "de", de: "ua" };
  var HTML_LANG = { ua: "uk", en: "en", de: "de" };
  var DATE_LOCALE = { ua: "uk-UA", en: "en-GB", de: "de-DE" };

  var I18N = {
    ua: {
      nav_portfolio: "Портфоліо",
      nav_blog: "Блог",
      nav_games: "Ігри",
      new_post: "Новий пост",
      blog_title: "Блог",
      blog_subtitle:
        "Статті про фронтенд-розробку, дизайн інтерфейсів і професійні висновки.",
      search_placeholder: "Пошук статей...",
      back_to_list: "До списку статей",
      copy_link: "Копіювати посилання",
      copied: "Посилання скопійовано",
      edit_post: "Редагувати",
      editor_hint:
        "Пост комітиться прямо в репозиторій GitHub (content/blog/<slug>.md). Після коміту GitHub Actions сам оновить індекс блогу, і стаття з'явиться на сайті за хвилину-дві.",
      access_legend: "Доступ до GitHub",
      token_label:
        "Fine-grained token (Contents: Read and write, тільки репозиторій DenyTeam)",
      token_check: "Перевірити доступ",
      token_remember: "Запам'ятати на цьому пристрої (інакше — тільки до закриття вкладки)",
      token_help_title: "Як створити токен?",
      token_help_1:
        "GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.",
      token_help_2:
        "Repository access: Only select repositories → Gopdon32/DenyTeam.",
      token_help_3:
        "Permissions → Repository permissions → Contents: Read and write. Більше нічого не треба.",
      token_help_4:
        "Токен надсилається тільки на api.github.com і ніде не зберігається на сайті.",
      token_help_link: "Відкрити створення токена на GitHub",
      post_legend: "1 · Основне",
      title_label: "Заголовок",
      date_label: "Дата",
      tags_label: "Теги (через кому)",
      cover_label: "Обкладинка: URL або шлях у репозиторії",
      cover_upload: "Завантажити файл",
      cover_note:
        "Файл закомітиться в assets/images/blog/ разом із постом. Максимум 5 МБ.",
      featured_label: "Позначити як featured (бейдж NEW)",
      body_legend: "4 · Текст статті (Markdown)",
      body_note:
        "EN/DE необов'язкові: якщо заповнені, у файл запишуться мовні блоки, і читач побачить текст своєю мовою.",
      publish: "Опублікувати в GitHub",
      save_changes: "Зберегти зміни в GitHub",
      delete_post: "Видалити пост",
      cancel: "Скасувати",
      preview: "Попередній перегляд",
      all_tags: "Усі",
      no_posts: "Статей поки немає або нічого не знайдено.",
      loading: "Завантаження...",
      load_error: "Не вдалося завантажити блог. Спробуй оновити сторінку.",
      read_more: "Читати далі",
      editor_new: "Новий пост",
      editor_edit: "Редагування поста",
      draft_saved: "Чернетку збережено",
      draft_restored: "Чернетку відновлено",
      token_required: "Встав GitHub-токен — без нього коміт неможливий.",
      checking: "Перевіряю...",
      token_ok: "Доступ є: {login}, push у DenyTeam дозволено.",
      token_no_push:
        "Токен прийнято ({login}), але push у DenyTeam не дозволено. Перевір Contents: Read and write і доступ саме до цього репозиторію.",
      slug_taken: "Такий slug уже зайнятий — зміни його або редагуй наявний пост.",
      slug_free: "Slug вільний.",
      slug_invalid: "Slug: тільки малі латинські літери, цифри й дефіси.",
      title_required: "Потрібен заголовок.",
      body_required: "Потрібен текст статті українською.",
      image_too_big: "Фото більше за 5 МБ — стисни його, будь ласка.",
      image_selected: "Файл обкладинки: {name} ({size} КБ). Закомітиться разом із постом.",
      publishing: "Публікую...",
      uploading_cover: "Комічу обкладинку в GitHub...",
      publishing_post: "Комічу пост у GitHub...",
      published: "Готово, пост у GitHub.",
      updated: "Готово, зміни в GitHub.",
      published_note:
        "GitHub Actions зараз оновить індекс блогу — стаття з'явиться у списку за хвилину-дві.",
      view_commit: "Дивитись коміт",
      open_post: "Відкрити статтю",
      deleted: "Пост видалено з GitHub. Індекс оновиться за хвилину-дві.",
      delete_confirm:
        "Видалити цей пост із репозиторію? Дію можна відкотити тільки через історію Git.",
      post_not_found: "Статтю не знайдено. Можливо, вона ще деплоїться.",
      words: "слів",
      chars: "символів",
      footer_text: "© 2026 DenyTeam. Зроблено з акцентом на якість.",
      login: "Увійти",
      logout: "Вийти",
      auth_title: "Доступ автора",
      auth_hint:
        "Створення й редагування постів доступне тільки власнику репозиторію. Увійди своїм GitHub-токеном — після перевірки з'явиться кнопка «Новий пост» і форма публікації.",
      auth_note:
        "Пароль у коді статичного сайту був би видимий усім у репозиторії, тому авторизація — саме токеном власника: без нього опублікувати пост технічно неможливо.",
      authorized_as: "Автор: {login}",
      not_owner:
        "Цей токен належить не власнику репозиторію ({login}). Доступ тільки для Gopdon32.",
      session_expired:
        "Сесія завершилась або GitHub відхилив токен. Увійди ще раз — чернетка збережена.",
      cover_legend: "2 · Обкладинка",
      excerpt_legend: "3 · Анонс",
      excerpt_note:
        "Короткий опис для картки й пошуку. Можна згенерувати з тексту.",
      generate_excerpt: "Згенерувати з тексту",
      remove_cover: "Прибрати обкладинку",
      discard_draft: "Скинути чернетку",
      draft_discarded: "Чернетку скинуто.",
      date_future:
        "Дата в майбутньому: запланованої публікації тут немає, пост з'явився б одразу. Постав сьогоднішню або ранішу дату.",
      slug_preview: "Адреса статті: blog.html#/post/{slug}",
      lang_note: "UA обов'язкова, EN/DE — за бажанням",
      advanced_settings: "Додатково",
      advanced_note: "slug, дата, теги, обкладинка, анонс — усе необов'язкове",
      excerpt_label: "Анонс (порожній — згенерується з тексту сам)",
      body_placeholder: "Текст статті (Markdown)…",
      hide_preview: "Сховати перегляд",
      uploading_images: "Завантажую фото в репозиторій...",
      inline_image_missing:
        "У тексті є фото, файл якого не прикріплено (чернетка після перезавантаження). Встав це фото ще раз кнопкою з картинкою або Ctrl+V.",
      image_inserted: "Фото вставлено в текст. Закомітиться разом із постом.",
      error_prefix: "Помилка: ",
    },
    en: {
      nav_portfolio: "Portfolio",
      nav_blog: "Blog",
      nav_games: "Games",
      new_post: "New post",
      blog_title: "Blog",
      blog_subtitle:
        "Articles about frontend development, interface design, and personal insights.",
      search_placeholder: "Search articles...",
      back_to_list: "Back to articles",
      copy_link: "Copy link",
      copied: "Link copied",
      edit_post: "Edit",
      editor_hint:
        "The post is committed straight to the GitHub repository (content/blog/<slug>.md). GitHub Actions then regenerates the blog index and the article appears on the site within a minute or two.",
      access_legend: "GitHub access",
      token_label:
        "Fine-grained token (Contents: Read and write, DenyTeam repository only)",
      token_check: "Check access",
      token_remember: "Remember on this device (otherwise until the tab is closed)",
      token_help_title: "How to create a token?",
      token_help_1:
        "GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.",
      token_help_2:
        "Repository access: Only select repositories → Gopdon32/DenyTeam.",
      token_help_3:
        "Permissions → Repository permissions → Contents: Read and write. Nothing else is needed.",
      token_help_4:
        "The token is only sent to api.github.com and is never stored on the site.",
      token_help_link: "Open token creation on GitHub",
      post_legend: "1 · Basics",
      title_label: "Title",
      date_label: "Date",
      tags_label: "Tags (comma separated)",
      cover_label: "Cover: URL or path in the repository",
      cover_upload: "Upload a file",
      cover_note:
        "The file will be committed to assets/images/blog/ together with the post. Max 5 MB.",
      featured_label: "Mark as featured (NEW badge)",
      body_legend: "4 · Article text (Markdown)",
      body_note:
        "EN/DE are optional: when filled in, language blocks are written to the file and readers see the text in their language.",
      publish: "Publish to GitHub",
      save_changes: "Save changes to GitHub",
      delete_post: "Delete post",
      cancel: "Cancel",
      preview: "Preview",
      all_tags: "All",
      no_posts: "No articles yet, or nothing matched the search.",
      loading: "Loading...",
      load_error: "Could not load the blog. Try refreshing the page.",
      read_more: "Read more",
      editor_new: "New post",
      editor_edit: "Edit post",
      draft_saved: "Draft saved",
      draft_restored: "Draft restored",
      token_required: "Paste a GitHub token — committing is impossible without it.",
      checking: "Checking...",
      token_ok: "Access confirmed: {login}, push to DenyTeam is allowed.",
      token_no_push:
        "Token accepted ({login}), but push to DenyTeam is not allowed. Check Contents: Read and write and access to this repository.",
      slug_taken: "This slug is already taken — change it or edit the existing post.",
      slug_free: "Slug is available.",
      slug_invalid: "Slug: lowercase Latin letters, digits and hyphens only.",
      title_required: "A title is required.",
      body_required: "The Ukrainian article text is required.",
      image_too_big: "The photo is larger than 5 MB — please compress it.",
      image_selected: "Cover file: {name} ({size} KB). It will be committed with the post.",
      publishing: "Publishing...",
      uploading_cover: "Committing the cover to GitHub...",
      publishing_post: "Committing the post to GitHub...",
      published: "Done, the post is on GitHub.",
      updated: "Done, changes are on GitHub.",
      published_note:
        "GitHub Actions is regenerating the blog index — the article will appear in the list within a minute or two.",
      view_commit: "View commit",
      open_post: "Open the article",
      deleted: "Post deleted from GitHub. The index will update within a minute or two.",
      delete_confirm:
        "Delete this post from the repository? It can only be restored via Git history.",
      post_not_found: "Article not found. It may still be deploying.",
      words: "words",
      chars: "characters",
      footer_text: "© 2026 DenyTeam. Built with focus on quality.",
      login: "Log in",
      logout: "Log out",
      auth_title: "Author access",
      auth_hint:
        "Creating and editing posts is available only to the repository owner. Log in with your GitHub token — after verification the New post button and the publish form will appear.",
      auth_note:
        "A password in static site code would be visible to everyone in the repository, so authorization uses the owner's token: publishing is technically impossible without it.",
      authorized_as: "Author: {login}",
      not_owner:
        "This token does not belong to the repository owner ({login}). Access is for Gopdon32 only.",
      session_expired:
        "The session ended or GitHub rejected the token. Log in again — your draft is saved.",
      cover_legend: "2 · Cover",
      excerpt_legend: "3 · Excerpt",
      excerpt_note:
        "Short description for the card and search. Can be generated from the text.",
      generate_excerpt: "Generate from text",
      remove_cover: "Remove cover",
      discard_draft: "Discard draft",
      draft_discarded: "Draft discarded.",
      date_future:
        "The date is in the future: there is no scheduled publishing here, the post would appear immediately. Use today or an earlier date.",
      slug_preview: "Article address: blog.html#/post/{slug}",
      lang_note: "UA is required, EN/DE optional",
      advanced_settings: "More options",
      advanced_note: "slug, date, tags, cover, excerpt — all optional",
      excerpt_label: "Excerpt (empty — generated from the text automatically)",
      body_placeholder: "Article text (Markdown)…",
      hide_preview: "Hide preview",
      uploading_images: "Uploading photos to the repository...",
      inline_image_missing:
        "The text contains a photo whose file is not attached (draft after reload). Insert that photo again with the image button or Ctrl+V.",
      image_inserted: "Photo inserted into the text. It will be committed with the post.",
      error_prefix: "Error: ",
    },
    de: {
      nav_portfolio: "Portfolio",
      nav_blog: "Blog",
      nav_games: "Spiele",
      new_post: "Neuer Beitrag",
      blog_title: "Blog",
      blog_subtitle:
        "Artikel über Frontend-Entwicklung, Interface-Design und persönliche Erkenntnisse.",
      search_placeholder: "Artikel suchen...",
      back_to_list: "Zurück zur Liste",
      copy_link: "Link kopieren",
      copied: "Link kopiert",
      edit_post: "Bearbeiten",
      editor_hint:
        "Der Beitrag wird direkt ins GitHub-Repository committet (content/blog/<slug>.md). GitHub Actions aktualisiert danach den Blog-Index, der Artikel erscheint in ein bis zwei Minuten auf der Website.",
      access_legend: "GitHub-Zugriff",
      token_label:
        "Fine-grained Token (Contents: Read and write, nur Repository DenyTeam)",
      token_check: "Zugriff prüfen",
      token_remember: "Auf diesem Gerät merken (sonst nur bis zum Schließen des Tabs)",
      token_help_title: "Wie erstellt man ein Token?",
      token_help_1:
        "GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.",
      token_help_2:
        "Repository access: Only select repositories → Gopdon32/DenyTeam.",
      token_help_3:
        "Permissions → Repository permissions → Contents: Read and write. Mehr ist nicht nötig.",
      token_help_4:
        "Das Token wird nur an api.github.com gesendet und nie auf der Website gespeichert.",
      token_help_link: "Token-Erstellung auf GitHub öffnen",
      post_legend: "1 · Grundlagen",
      title_label: "Titel",
      date_label: "Datum",
      tags_label: "Tags (durch Komma getrennt)",
      cover_label: "Cover: URL oder Pfad im Repository",
      cover_upload: "Datei hochladen",
      cover_note:
        "Die Datei wird zusammen mit dem Beitrag nach assets/images/blog/ committet. Max. 5 MB.",
      featured_label: "Als featured markieren (NEW-Badge)",
      body_legend: "4 · Artikeltext (Markdown)",
      body_note:
        "EN/DE sind optional: Ausgefüllt werden Sprachblöcke in die Datei geschrieben, Leser sehen den Text in ihrer Sprache.",
      publish: "Auf GitHub veröffentlichen",
      save_changes: "Änderungen auf GitHub speichern",
      delete_post: "Beitrag löschen",
      cancel: "Abbrechen",
      preview: "Vorschau",
      all_tags: "Alle",
      no_posts: "Noch keine Artikel oder nichts gefunden.",
      loading: "Laden...",
      load_error: "Blog konnte nicht geladen werden. Bitte Seite neu laden.",
      read_more: "Weiterlesen",
      editor_new: "Neuer Beitrag",
      editor_edit: "Beitrag bearbeiten",
      draft_saved: "Entwurf gespeichert",
      draft_restored: "Entwurf wiederhergestellt",
      token_required: "GitHub-Token einfügen — ohne geht kein Commit.",
      checking: "Prüfe...",
      token_ok: "Zugriff bestätigt: {login}, Push nach DenyTeam erlaubt.",
      token_no_push:
        "Token akzeptiert ({login}), aber Push nach DenyTeam nicht erlaubt. Contents: Read and write und Repository-Zugriff prüfen.",
      slug_taken: "Dieser Slug ist vergeben — ändern oder den vorhandenen Beitrag bearbeiten.",
      slug_free: "Slug ist frei.",
      slug_invalid: "Slug: nur Kleinbuchstaben, Ziffern und Bindestriche.",
      title_required: "Ein Titel ist erforderlich.",
      body_required: "Der ukrainische Artikeltext ist erforderlich.",
      image_too_big: "Das Foto ist größer als 5 MB — bitte komprimieren.",
      image_selected: "Cover-Datei: {name} ({size} KB). Wird mit dem Beitrag committet.",
      publishing: "Veröffentliche...",
      uploading_cover: "Committe das Cover auf GitHub...",
      publishing_post: "Committe den Beitrag auf GitHub...",
      published: "Fertig, der Beitrag ist auf GitHub.",
      updated: "Fertig, Änderungen sind auf GitHub.",
      published_note:
        "GitHub Actions aktualisiert den Blog-Index — der Artikel erscheint in ein bis zwei Minuten in der Liste.",
      view_commit: "Commit ansehen",
      open_post: "Artikel öffnen",
      deleted: "Beitrag von GitHub gelöscht. Der Index aktualisiert sich in ein bis zwei Minuten.",
      delete_confirm:
        "Diesen Beitrag aus dem Repository löschen? Wiederherstellung nur über die Git-Historie.",
      post_not_found: "Artikel nicht gefunden. Er wird eventuell noch deployed.",
      words: "Wörter",
      chars: "Zeichen",
      footer_text: "© 2026 DenyTeam. Mit Fokus auf Qualität erstellt.",
      login: "Anmelden",
      logout: "Abmelden",
      auth_title: "Autorenzugriff",
      auth_hint:
        "Beiträge erstellen und bearbeiten kann nur der Repository-Inhaber. Melde dich mit deinem GitHub-Token an — danach erscheinen die Schaltfläche „Neuer Beitrag“ und das Formular.",
      auth_note:
        "Ein Passwort im Code einer statischen Website wäre für alle im Repository sichtbar, deshalb erfolgt die Autorisierung über das Token des Inhabers: Ohne es ist Veröffentlichen technisch unmöglich.",
      authorized_as: "Autor: {login}",
      not_owner:
        "Dieses Token gehört nicht dem Repository-Inhaber ({login}). Zugriff nur für Gopdon32.",
      session_expired:
        "Die Sitzung ist beendet oder GitHub hat das Token abgelehnt. Melde dich erneut an — der Entwurf ist gespeichert.",
      cover_legend: "2 · Cover",
      excerpt_legend: "3 · Auszug",
      excerpt_note:
        "Kurze Beschreibung für Karte und Suche. Kann aus dem Text generiert werden.",
      generate_excerpt: "Aus Text generieren",
      remove_cover: "Cover entfernen",
      discard_draft: "Entwurf verwerfen",
      draft_discarded: "Entwurf verworfen.",
      date_future:
        "Das Datum liegt in der Zukunft: Geplante Veröffentlichung gibt es hier nicht, der Beitrag erschiene sofort. Heute oder ein früheres Datum verwenden.",
      slug_preview: "Artikeladresse: blog.html#/post/{slug}",
      lang_note: "UA ist Pflicht, EN/DE optional",
      advanced_settings: "Weitere Optionen",
      advanced_note: "Slug, Datum, Tags, Cover, Auszug — alles optional",
      excerpt_label: "Auszug (leer — wird automatisch aus dem Text generiert)",
      body_placeholder: "Artikeltext (Markdown)…",
      hide_preview: "Vorschau ausblenden",
      uploading_images: "Fotos werden ins Repository hochgeladen...",
      inline_image_missing:
        "Im Text ist ein Foto, dessen Datei nicht angehängt ist (Entwurf nach Neuladen). Füge es erneut über die Bild-Schaltfläche oder Strg+V ein.",
      image_inserted: "Foto in den Text eingefügt. Es wird mit dem Beitrag committet.",
      error_prefix: "Fehler: ",
    },
  };

  /* ================= Pure core (unit-testable) ================= */

  var TRANSLIT = {
    а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye",
    ж: "zh", з: "z", и: "y", і: "i", ї: "yi", й: "j", к: "k", л: "l",
    м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
    ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y",
    ь: "", э: "e", ю: "yu", я: "ya", ё: "yo",
  };

  function slugify(title) {
    var out = "";
    var lower = String(title || "").toLowerCase();
    for (var i = 0; i < lower.length; i++) {
      var ch = lower[i];
      if (TRANSLIT[ch] !== undefined) out += TRANSLIT[ch];
      else if (/[a-z0-9]/.test(ch)) out += ch;
      else out += "-";
    }
    return out
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80)
      .replace(/-+$/g, "");
  }

  function normalizeAssetPath(path) {
    if (!path) return "";
    var p = String(path).trim();
    if (/^(https?:)?\/\//i.test(p) || p.indexOf("data:") === 0) return p;
    return p.replace(/^\.?\//, "");
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function yamlQuote(value) {
    return JSON.stringify(String(value == null ? "" : value));
  }

  function buildMarkdownFile(post) {
    var lines = ["---"];
    lines.push("title: " + yamlQuote(post.title));
    lines.push("date: " + yamlQuote(post.date));
    if (post.tags && post.tags.length) {
      lines.push("tags:");
      post.tags.forEach(function (tag) {
        lines.push("  - " + yamlQuote(tag));
      });
    } else {
      lines.push("tags: []");
    }
    lines.push("slug: " + yamlQuote(post.slug));
    if (post.excerpt && post.excerpt.ua) {
      lines.push("excerpt: " + yamlQuote(post.excerpt.ua));
    }
    lines.push('category: "blog"');
    if (post.image) lines.push("image: " + yamlQuote(normalizeAssetPath(post.image)));
    if (post.excerpt) {
      if (post.excerpt.ua) lines.push("desc_ua: " + yamlQuote(post.excerpt.ua));
      if (post.excerpt.en) lines.push("desc_en: " + yamlQuote(post.excerpt.en));
      if (post.excerpt.de) lines.push("desc_de: " + yamlQuote(post.excerpt.de));
    }
    lines.push("featured: " + (post.featured ? "true" : "false"));
    lines.push("---");
    lines.push("");

    var bodies = post.body || {};
    var hasTranslations = Boolean(
      (bodies.en && bodies.en.trim()) || (bodies.de && bodies.de.trim()),
    );
    if (!hasTranslations) {
      lines.push(String(bodies.ua || "").trim());
    } else {
      LANGS.forEach(function (lang) {
        var text = bodies[lang] && bodies[lang].trim();
        if (!text) return;
        lines.push("<!-- :::" + lang + " -->");
        lines.push("");
        lines.push(text);
        lines.push("<!-- ::: -->");
        lines.push("");
      });
    }
    return lines.join("\n").replace(/\n+$/, "\n");
  }

  function unquoteYaml(value) {
    var v = String(value == null ? "" : value).trim();
    if (v.length >= 2 && v[0] === '"' && v[v.length - 1] === '"') {
      try {
        return JSON.parse(v);
      } catch (e) {
        return v.slice(1, -1);
      }
    }
    if (v.length >= 2 && v[0] === "'" && v[v.length - 1] === "'") {
      return v.slice(1, -1).replace(/''/g, "'");
    }
    return v;
  }

  function parseFrontmatter(text) {
    var match = String(text || "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!match) return { meta: {}, body: String(text || "") };
    var meta = { tags: [] };
    var lines = match[1].split(/\r?\n/);
    var inTags = false;
    lines.forEach(function (line) {
      var tagItem = line.match(/^\s+-\s+(.*)$/);
      if (inTags && tagItem) {
        meta.tags.push(unquoteYaml(tagItem[1]));
        return;
      }
      var kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (!kv) return;
      var key = kv[1];
      var value = kv[2];
      inTags = key === "tags" && value.trim() === "";
      if (key === "tags") {
        if (value.trim() === "[]") meta.tags = [];
        else if (value.trim().charAt(0) === "[") {
          meta.tags = value
            .trim()
            .replace(/^\[|\]$/g, "")
            .split(",")
            .map(function (t) {
              return unquoteYaml(t);
            })
            .filter(Boolean);
        }
        return;
      }
      if (key === "featured") {
        meta.featured = value.trim() === "true";
        return;
      }
      meta[key] = unquoteYaml(value);
    });
    return { meta: meta, body: String(text).slice(match[0].length) };
  }

  function splitBodyLanguages(body) {
    var result = { ua: "", en: "", de: "" };
    var regex = /<!-- :::(ua|en|de) -->([\s\S]*?)<!-- ::: -->/g;
    var match;
    var found = false;
    while ((match = regex.exec(String(body || ""))) !== null) {
      result[match[1]] = match[2].trim();
      found = true;
    }
    if (!found) result.ua = String(body || "").trim();
    return result;
  }

  function base64EncodeUtf8(text) {
    var bytes = new TextEncoder().encode(String(text));
    return base64EncodeBytes(bytes);
  }

  function base64EncodeBytes(bytes) {
    var binary = "";
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(
        null,
        bytes.subarray(i, i + chunk),
      );
    }
    return btoa(binary);
  }

  function normalizeTags(tags) {
    var seen = {};
    var result = [];
    (tags || []).forEach(function (tag) {
      var clean = String(tag || "").trim().replace(/^#/, "");
      var key = clean.toLowerCase();
      if (!clean || seen[key]) return;
      seen[key] = true;
      result.push(clean);
    });
    return result;
  }

  function excerptFromMarkdown(md, maxLength) {
    var limit = maxLength || 220;
    var text = String(md || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/[*_`>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length <= limit) return text;
    var cut = text.slice(0, limit);
    var lastSpace = cut.lastIndexOf(" ");
    if (lastSpace > limit * 0.6) cut = cut.slice(0, lastSpace);
    return cut.replace(/[\s,;:]+$/, "") + "…";
  }

  function isOwnerAuthorized(result) {
    return Boolean(
      result &&
        result.canPush &&
        String(result.login || "").toLowerCase() === GH.owner.toLowerCase(),
    );
  }

  function validatePost(post, today) {
    var errors = [];
    if (!post.title || !post.title.trim()) errors.push("title_required");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug || "")) {
      errors.push("slug_invalid");
    }
    if (!post.body || !post.body.ua || !post.body.ua.trim()) {
      errors.push("body_required");
    }
    var todayStr = today || new Date().toISOString().slice(0, 10);
    if (post.date && String(post.date).slice(0, 10) > todayStr) {
      errors.push("date_future");
    }
    return errors;
  }

  /* ================= GitHub API ================= */

  function ghError(status, message, code) {
    var err = new Error(message || "GitHub API error " + status);
    err.status = status;
    err.code = code || null;
    return err;
  }

  function ghFetch(fetchImpl, token, path, options) {
    options = options || {};
    var headers = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (token) headers.Authorization = "Bearer " + token;
    if (options.body) headers["Content-Type"] = "application/json";
    return fetchImpl(GH.api + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    }).then(function (res) {
      return res
        .json()
        .catch(function () {
          return {};
        })
        .then(function (data) {
          return { status: res.status, ok: res.ok, data: data };
        });
    });
  }

  function contentsPath(path) {
    return (
      "/repos/" +
      GH.owner +
      "/" +
      GH.repo +
      "/contents/" +
      path.split("/").map(encodeURIComponent).join("/")
    );
  }

  function getFileSha(fetchImpl, token, path) {
    return ghFetch(
      fetchImpl,
      token,
      contentsPath(path) + "?ref=" + GH.branch,
    ).then(function (res) {
      if (res.status === 404) return null;
      if (!res.ok) throw ghError(res.status, res.data && res.data.message);
      return res.data.sha;
    });
  }

  function putFile(fetchImpl, token, path, base64Content, message, sha) {
    var body = {
      message: message,
      content: base64Content,
      branch: GH.branch,
    };
    if (sha) body.sha = sha;
    return ghFetch(fetchImpl, token, contentsPath(path), {
      method: "PUT",
      body: body,
    }).then(function (res) {
      if (!res.ok) throw ghError(res.status, res.data && res.data.message);
      return res.data;
    });
  }

  function checkToken(fetchImpl, token) {
    return ghFetch(fetchImpl, token, "/user").then(function (userRes) {
      if (!userRes.ok) {
        throw ghError(userRes.status, userRes.data && userRes.data.message);
      }
      return ghFetch(
        fetchImpl,
        token,
        "/repos/" + GH.owner + "/" + GH.repo,
      ).then(function (repoRes) {
        if (!repoRes.ok) {
          throw ghError(repoRes.status, repoRes.data && repoRes.data.message);
        }
        return {
          login: userRes.data.login,
          canPush: Boolean(
            repoRes.data.permissions && repoRes.data.permissions.push,
          ),
        };
      });
    });
  }

  /*
   * post: {title, slug, date, tags, image, excerpt{ua,en,de},
   *        body{ua,en,de}, featured, isEdit}
   * imageFile (optional): {ext, base64} — committed before the post.
   * onStep(stepName) is called with "cover" / "post" for progress UI.
   */
  function publishPost(fetchImpl, token, post, imageFile, onStep, inlineImages) {
    var postPath = "content/blog/" + post.slug + ".md";
    var imagePath = null;
    var chain = Promise.resolve();

    (inlineImages || []).forEach(function (inline) {
      chain = chain.then(function () {
        if (onStep) onStep("inline");
        return getFileSha(fetchImpl, token, inline.path).then(function (sha) {
          return putFile(
            fetchImpl,
            token,
            inline.path,
            inline.base64,
            "blog: photo for " + post.slug,
            sha,
          );
        });
      });
    });

    if (imageFile) {
      imagePath =
        "assets/images/blog/" + post.slug + "." + imageFile.ext;
      chain = chain.then(function () {
        if (onStep) onStep("cover");
        return getFileSha(fetchImpl, token, imagePath).then(function (sha) {
          return putFile(
            fetchImpl,
            token,
            imagePath,
            imageFile.base64,
            "blog: cover for " + post.slug,
            sha,
          );
        });
      });
    }

    return chain.then(function () {
      if (onStep) onStep("post");
      var finalPost = Object.assign({}, post, {
        image: imagePath || post.image || "",
      });
      var markdown = buildMarkdownFile(finalPost);
      return getFileSha(fetchImpl, token, postPath).then(function (sha) {
        if (sha && !post.isEdit) {
          throw ghError(422, "Slug already exists: " + post.slug, "SLUG_EXISTS");
        }
        var message = post.isEdit
          ? "blog: update " + post.slug
          : "blog: add " + post.slug;
        return putFile(
          fetchImpl,
          token,
          postPath,
          base64EncodeUtf8(markdown),
          message,
          sha,
        ).then(function (data) {
          return {
            postPath: postPath,
            imagePath: imagePath,
            commitUrl: data.commit && data.commit.html_url,
            fileUrl: data.content && data.content.html_url,
          };
        });
      });
    });
  }

  function deletePost(fetchImpl, token, slug) {
    var postPath = "content/blog/" + slug + ".md";
    return getFileSha(fetchImpl, token, postPath).then(function (sha) {
      if (!sha) throw ghError(404, "Post not found: " + slug, "NOT_FOUND");
      return ghFetch(fetchImpl, token, contentsPath(postPath), {
        method: "DELETE",
        body: {
          message: "blog: delete " + slug,
          sha: sha,
          branch: GH.branch,
        },
      }).then(function (res) {
        if (!res.ok) throw ghError(res.status, res.data && res.data.message);
        return {
          commitUrl: res.data.commit && res.data.commit.html_url,
        };
      });
    });
  }

  var Core = {
    GH: GH,
    slugify: slugify,
    normalizeAssetPath: normalizeAssetPath,
    escapeHtml: escapeHtml,
    buildMarkdownFile: buildMarkdownFile,
    parseFrontmatter: parseFrontmatter,
    splitBodyLanguages: splitBodyLanguages,
    base64EncodeUtf8: base64EncodeUtf8,
    base64EncodeBytes: base64EncodeBytes,
    validatePost: validatePost,
    normalizeTags: normalizeTags,
    excerptFromMarkdown: excerptFromMarkdown,
    isOwnerAuthorized: isOwnerAuthorized,
    checkToken: checkToken,
    publishPost: publishPost,
    deletePost: deletePost,
    getFileSha: getFileSha,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = Core;
  }
  if (typeof document === "undefined") return;

  /* ================= Browser UI ================= */

  var lang = localStorage.getItem("lang");
  if (LANGS.indexOf(lang) === -1) lang = "ua";

  var posts = [];
  var postsLoaded = false;
  var activeTag = "all";
  var searchTerm = "";
  var currentSlug = null;
  var editorMode = "new"; // "new" | "edit"
  var slugTouched = false;
  var activeEditorLang = "ua";
  var pendingImage = null; // {file, ext, name}
  var pendingInlineImages = []; // {path, file, ext, name, objectUrl}
  var auth = { token: "", login: "", verified: false };
  var authChecking = false;
  var pendingRoute = null;
  var resumeEditor = false;
  var formDirty = false;

  function $(id) {
    return document.getElementById(id);
  }

  function t(key, vars) {
    var text = (I18N[lang] && I18N[lang][key]) || I18N.ua[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        text = text.replace("{" + name + "}", vars[name]);
      });
    }
    return text;
  }

  function applyI18n() {
    document.documentElement.lang = HTML_LANG[lang];
    $("lang-switch").textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document
      .querySelectorAll("[data-i18n-placeholder]")
      .forEach(function (el) {
        el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
      });
    $("footer-text").textContent = t("footer_text");
    $("publish-btn").querySelector("span").textContent =
      editorMode === "edit" ? t("save_changes") : t("publish");
    $("editor-title").textContent =
      editorMode === "edit" ? t("editor_edit") : t("editor_new");
    updateAuthUI();
  }

  function updateAuthUI() {
    var newBtn = $("new-post-btn");
    var authBtn = $("auth-btn");
    var logoutBtn = $("logout-btn");
    var editBtn = $("post-edit");
    if (newBtn) newBtn.hidden = !auth.verified;
    if (authBtn) authBtn.hidden = auth.verified;
    if (logoutBtn) logoutBtn.hidden = !auth.verified;
    if (editBtn) editBtn.hidden = !auth.verified;
    var label = $("session-label");
    if (label) {
      label.textContent = auth.verified
        ? t("authorized_as", { login: auth.login })
        : "";
    }
  }

  function setAuth(token, login) {
    auth = { token: token, login: login, verified: true };
    updateAuthUI();
  }

  function clearAuth() {
    auth = { token: "", login: "", verified: false };
    try {
      sessionStorage.removeItem("denyteam-gh-token-session");
      localStorage.removeItem("denyteam-gh-token");
    } catch (e) {}
    updateAuthUI();
  }

  function requireAuth(routeHash) {
    pendingRoute = routeHash || "#/new";
    if (window.location.hash !== "#/login") {
      window.location.hash = "#/login";
    } else {
      showView("auth");
    }
    var input = $("auth-token");
    if (input) setTimeout(function () { input.focus(); }, 50);
  }

  function localizedDesc(post) {
    var desc = post.desc || {};
    return desc[lang] || desc.ua || desc.en || desc.de || "";
  }

  function formatDate(value) {
    if (!value) return "";
    var date = new Date(value);
    if (isNaN(date.getTime())) return String(value).slice(0, 10);
    return date.toLocaleDateString(DATE_LOCALE[lang], {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function renderMarkdown(md) {
    if (window.marked && window.DOMPurify) {
      var html = window.DOMPurify.sanitize(window.marked.parse(md || ""));
      // Project site lives under /DenyTeam/: absolute /assets would 404.
      html = html.replace(/src="\/assets\//g, 'src="assets/');
      pendingInlineImages.forEach(function (inline) {
        html = html.split('src="' + inline.path + '"').join(
          'src="' + inline.objectUrl + '"',
        );
      });
      return html;
    }
    return String(md || "")
      .split(/\n{2,}/)
      .map(function (p) {
        return "<p>" + escapeHtml(p).replace(/\n/g, "<br>") + "</p>";
      })
      .join("");
  }

  function loadPosts() {
    if (postsLoaded) return Promise.resolve(posts);
    return fetch("data/projects.json?v=" + Date.now())
      .then(function (res) {
        if (!res.ok) throw new Error("projects.json " + res.status);
        return res.json();
      })
      .then(function (db) {
        posts = ((db.blog && db.blog.posts) || [])
          .slice()
          .sort(function (a, b) {
            return new Date(b.date) - new Date(a.date);
          });
        postsLoaded = true;
        return posts;
      });
  }

  /* ----- List ----- */

  function renderTags() {
    var tags = [];
    posts.forEach(function (post) {
      (post.tags || []).forEach(function (tag) {
        if (tags.indexOf(tag) === -1) tags.push(tag);
      });
    });
    var html =
      '<button type="button" class="blog-tag-chip' +
      (activeTag === "all" ? " active" : "") +
      '" data-tag="all">' +
      escapeHtml(t("all_tags")) +
      "</button>";
    tags.forEach(function (tag) {
      html +=
        '<button type="button" class="blog-tag-chip' +
        (activeTag === tag ? " active" : "") +
        '" data-tag="' +
        escapeHtml(tag) +
        '">#' +
        escapeHtml(tag) +
        "</button>";
    });
    $("blog-tags").innerHTML = html;
    var datalist = $("existing-tags");
    if (datalist) {
      datalist.innerHTML = tags
        .map(function (tag) {
          return '<option value="' + escapeHtml(tag) + '"></option>';
        })
        .join("");
    }
    $("blog-tags")
      .querySelectorAll(".blog-tag-chip")
      .forEach(function (chip) {
        chip.addEventListener("click", function () {
          activeTag = chip.getAttribute("data-tag");
          renderTags();
          renderList();
        });
      });
  }

  function renderList() {
    var query = searchTerm.trim().toLowerCase();
    var visible = posts.filter(function (post) {
      if (activeTag !== "all" && (post.tags || []).indexOf(activeTag) === -1) {
        return false;
      }
      if (!query) return true;
      var haystack = [
        post.title,
        localizedDesc(post),
        (post.tags || []).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    $("blog-grid").innerHTML = visible
      .map(function (post) {
        var image = normalizeAssetPath(post.image);
        return (
          '<a class="card post-card revealed" href="#/post/' +
          encodeURIComponent(post.slug) +
          '">' +
          (post.featured ? '<div class="featured-badge">NEW</div>' : "") +
          '<div class="card-img" style="background-image:url(\'' +
          escapeHtml(image) +
          "')\"></div>" +
          '<div class="card-content">' +
          '<span class="blog-card-date">' +
          escapeHtml(formatDate(post.date)) +
          "</span>" +
          '<div class="tags">' +
          (post.tags || [])
            .map(function (tag) {
              return '<span class="tag">#' + escapeHtml(tag) + "</span>";
            })
            .join("") +
          "</div>" +
          "<h3>" +
          escapeHtml(post.title) +
          "</h3>" +
          '<p class="blog-card-desc">' +
          escapeHtml(localizedDesc(post)) +
          "</p>" +
          '<span class="btn-open">' +
          escapeHtml(t("read_more")) +
          "</span>" +
          "</div></a>"
        );
      })
      .join("");

    var empty = $("blog-empty");
    empty.hidden = visible.length > 0;
    empty.textContent = t("no_posts");
  }

  /* ----- Reader ----- */

  function fetchPostMarkdown(slug) {
    var known = posts.filter(function (p) {
      return p.slug === slug;
    })[0];
    var path =
      (known && known.content_path) || "content/blog/" + slug + ".md";
    return fetch(normalizeAssetPath(path) + "?v=" + Date.now()).then(
      function (res) {
        if (!res.ok) throw new Error("post " + res.status);
        return res.text();
      },
    );
  }

  function renderPost(slug) {
    currentSlug = slug;
    $("post-title").textContent = t("loading");
    $("post-body").innerHTML = "";
    $("post-desc").textContent = "";
    $("post-date").textContent = "";
    $("post-tags").innerHTML = "";
    $("post-cover").hidden = true;
    $("post-edit").href = "#/edit/" + encodeURIComponent(slug);

    loadPosts()
      .catch(function () {
        return [];
      })
      .then(function () {
        return fetchPostMarkdown(slug);
      })
      .then(function (text) {
        var parsed = parseFrontmatter(text);
        var meta = parsed.meta;
        var bodies = splitBodyLanguages(parsed.body);
        var body = bodies[lang] || bodies.ua || bodies.en || bodies.de || "";
        var desc =
          meta["desc_" + lang] ||
          meta.desc_ua ||
          meta.excerpt ||
          meta.desc_en ||
          "";

        document.title = (meta.title || slug) + " — DenyTeam Blog";
        $("post-title").textContent = meta.title || slug;
        $("post-desc").textContent = desc;
        $("post-date").textContent = formatDate(meta.date);
        $("post-tags").innerHTML = (meta.tags || [])
          .map(function (tag) {
            return '<span class="tag">#' + escapeHtml(tag) + "</span>";
          })
          .join("");
        var cover = normalizeAssetPath(meta.image);
        if (cover) {
          $("post-cover").src = cover;
          $("post-cover").alt = meta.title || "";
          $("post-cover").hidden = false;
        }
        $("post-body").innerHTML = renderMarkdown(body);
        window.scrollTo(0, 0);
      })
      .catch(function () {
        $("post-title").textContent = t("post_not_found");
        $("post-body").innerHTML = "";
      });
  }

  /* ----- Editor ----- */

  function updateEditorLangButtons() {
    document.querySelectorAll("[data-editor-lang]").forEach(function (btn) {
      var code = btn.getAttribute("data-editor-lang");
      var filled = $("f-body-" + code).value.trim().length > 0;
      btn.classList.toggle("filled", filled);
      btn.classList.toggle("active", code === activeEditorLang);
      btn.setAttribute(
        "aria-selected",
        code === activeEditorLang ? "true" : "false",
      );
    });
  }

  function setEditorLang(code) {
    activeEditorLang = code;
    document.querySelectorAll("[data-body]").forEach(function (el) {
      el.hidden = el.getAttribute("data-body") !== code;
    });
    document.querySelectorAll("[data-excerpt]").forEach(function (el) {
      el.hidden = el.getAttribute("data-excerpt") !== code;
    });
    updateEditorLangButtons();
    updatePreview();
  }

  function collectForm() {
    return {
      title: $("f-title").value.trim(),
      slug: $("f-slug").value.trim(),
      date: $("f-date").value || new Date().toISOString().slice(0, 10),
      tags: normalizeTags($("f-tags").value.split(",")),
      image: $("f-image").value.trim(),
      excerpt: {
        ua: $("f-excerpt-ua").value.trim(),
        en: $("f-excerpt-en").value.trim(),
        de: $("f-excerpt-de").value.trim(),
      },
      body: {
        ua: $("f-body-ua").value,
        en: $("f-body-en").value,
        de: $("f-body-de").value,
      },
      featured: $("f-featured").checked,
      isEdit: editorMode === "edit",
    };
  }

  function fillForm(post) {
    $("f-title").value = post.title || "";
    $("f-slug").value = post.slug || "";
    $("f-date").value = String(post.date || "").slice(0, 10);
    $("f-tags").value = (post.tags || []).join(", ");
    $("f-image").value = post.image || "";
    $("f-excerpt-ua").value = (post.excerpt && post.excerpt.ua) || "";
    $("f-excerpt-en").value = (post.excerpt && post.excerpt.en) || "";
    $("f-excerpt-de").value = (post.excerpt && post.excerpt.de) || "";
    $("f-body-ua").value = (post.body && post.body.ua) || "";
    $("f-body-en").value = (post.body && post.body.en) || "";
    $("f-body-de").value = (post.body && post.body.de) || "";
    $("f-featured").checked = Boolean(post.featured);
    pendingImage = null;
    pendingInlineImages.forEach(function (inline) {
      if (inline.objectUrl && URL.revokeObjectURL) {
        URL.revokeObjectURL(inline.objectUrl);
      }
    });
    pendingInlineImages = [];
    $("f-image-file").value = "";
    formDirty = false;
    clearInvalid();
    updateCoverPreview();
    updateEditorLangButtons();
    updatePreview();
  }

  function clearInvalid() {
    document
      .querySelectorAll("#post-form .invalid")
      .forEach(function (el) {
        el.classList.remove("invalid");
      });
  }

  function resetEditor(mode) {
    editorMode = mode;
    slugTouched = mode === "edit";
    $("f-slug").readOnly = mode === "edit";
    $("delete-btn").hidden = mode !== "edit";
    setFormStatus("", "");
    setFieldStatus("slug-status", "", "");
    $("draft-status").textContent = "";
    $("discard-btn").hidden = mode !== "new";
    $("preview-panel").hidden = true;
    $("preview-toggle").setAttribute("aria-expanded", "false");
    activeEditorLang = "ua";
    document.querySelectorAll("[data-body]").forEach(function (el) {
      el.hidden = el.getAttribute("data-body") !== "ua";
    });
    document.querySelectorAll("[data-excerpt]").forEach(function (el) {
      el.hidden = el.getAttribute("data-excerpt") !== "ua";
    });
    applyI18n();
  }

  function openNewPost() {
    resetEditor("new");
    var draft = null;
    try {
      draft = JSON.parse(localStorage.getItem("denyteam-blog-draft") || "null");
    } catch (e) {
      draft = null;
    }
    if (draft && (draft.title || (draft.body && draft.body.ua))) {
      fillForm(draft);
      slugTouched = Boolean(draft.slug);
      $("draft-status").textContent = t("draft_restored");
    } else {
      fillForm({
        date: new Date().toISOString().slice(0, 10),
        excerpt: {},
        body: {},
        tags: [],
      });
    }
  }

  function openEditPost(slug) {
    resetEditor("edit");
    currentSlug = slug;
    fillForm({ slug: slug, title: t("loading"), excerpt: {}, body: {}, tags: [] });
    loadPosts()
      .catch(function () {
        return [];
      })
      .then(function () {
        return fetchPostMarkdown(slug);
      })
      .then(function (text) {
        var parsed = parseFrontmatter(text);
        var meta = parsed.meta;
        var editDraft = null;
        try {
          editDraft = JSON.parse(
            localStorage.getItem("denyteam-blog-draft-edit-" + slug) || "null",
          );
        } catch (e) {
          editDraft = null;
        }
        if (editDraft && editDraft.slug === slug && editDraft.body) {
          fillForm(editDraft);
          $("draft-status").textContent = t("draft_restored");
          return;
        }
        fillForm({
          title: meta.title || slug,
          slug: meta.slug || slug,
          date: meta.date,
          tags: meta.tags || [],
          image: normalizeAssetPath(meta.image),
          excerpt: {
            ua: meta.desc_ua || meta.excerpt || "",
            en: meta.desc_en || "",
            de: meta.desc_de || "",
          },
          body: splitBodyLanguages(parsed.body),
          featured: meta.featured,
        });
      })
      .catch(function () {
        setFormStatus("err", t("post_not_found"));
      });
  }

  function verifyStoredAuth() {
    var token = "";
    try {
      token =
        sessionStorage.getItem("denyteam-gh-token-session") ||
        localStorage.getItem("denyteam-gh-token") ||
        "";
    } catch (e) {
      token = "";
    }
    if (!token) {
      updateAuthUI();
      return Promise.resolve(false);
    }
    authChecking = true;
    return checkToken(window.fetch.bind(window), token)
      .then(function (result) {
        authChecking = false;
        if (!isOwnerAuthorized(result)) {
          clearAuth();
          return false;
        }
        try {
          sessionStorage.setItem("denyteam-gh-token-session", token);
        } catch (e) {}
        setAuth(token, result.login);
        return true;
      })
      .catch(function () {
        authChecking = false;
        clearAuth();
        return false;
      });
  }

  function onLogin(event) {
    event.preventDefault();
    var token = $("auth-token").value.trim();
    if (!token) {
      setFieldStatus("auth-status", "err", t("token_required"));
      $("auth-token").focus();
      return;
    }
    var submit = $("auth-submit");
    submit.disabled = true;
    setFieldStatus("auth-status", "", t("checking"));
    checkToken(window.fetch.bind(window), token)
      .then(function (result) {
        if (!result.canPush) {
          setFieldStatus(
            "auth-status",
            "err",
            t("token_no_push", { login: result.login }),
          );
          return;
        }
        if (!isOwnerAuthorized(result)) {
          setFieldStatus(
            "auth-status",
            "err",
            t("not_owner", { login: result.login }),
          );
          return;
        }
        try {
          sessionStorage.setItem("denyteam-gh-token-session", token);
          if ($("auth-remember").checked) {
            localStorage.setItem("denyteam-gh-token", token);
          } else {
            localStorage.removeItem("denyteam-gh-token");
          }
        } catch (e) {}
        $("auth-token").value = "";
        setFieldStatus("auth-status", "", "");
        setAuth(token, result.login);
        var target = pendingRoute || "#/new";
        pendingRoute = null;
        if (resumeEditor && target.indexOf("#/") === 0) {
          resumeEditor = false;
          showView("editor");
          if (window.location.hash !== target) {
            history.replaceState(null, "", target);
          }
          return;
        }
        if (window.location.hash === target) route();
        else window.location.hash = target;
      })
      .catch(function (err) {
        setFieldStatus(
          "auth-status",
          "err",
          t("error_prefix") + describeError(err),
        );
      })
      .then(function () {
        submit.disabled = false;
      });
  }

  function onLogout() {
    clearAuth();
    pendingRoute = null;
    resumeEditor = false;
    if (/^#\/(new|edit\/|login)/.test(window.location.hash)) {
      window.location.hash = "#/";
    } else {
      updateAuthUI();
    }
  }

  function setFieldStatus(id, kind, text) {
    var el = $(id);
    el.className = "blog-field-status" + (kind ? " " + kind : "");
    el.textContent = text || "";
  }

  function setFormStatus(kind, html) {
    var el = $("form-status");
    el.className = "blog-form-status" + (kind ? " " + kind : "");
    el.innerHTML = html || "";
  }

  function updateCoverPreview() {
    var src = "";
    if (pendingImage && pendingImage.objectUrl) src = pendingImage.objectUrl;
    else src = normalizeAssetPath($("f-image").value.trim());
    var img = $("cover-preview");
    if (src) {
      img.src = src;
      img.hidden = false;
    } else {
      img.hidden = true;
      img.removeAttribute("src");
    }
    var preview = $("preview-cover");
    if (src) {
      preview.src = src;
      preview.hidden = false;
    } else {
      preview.hidden = true;
      preview.removeAttribute("src");
    }
    var removeBtn = $("cover-remove");
    if (removeBtn) removeBtn.hidden = !src;
  }

  var previewTimer = null;
  function updatePreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(function () {
      var post = collectForm();
      var previewLang = activeEditorLang;
      var body =
        post.body[previewLang] && post.body[previewLang].trim()
          ? post.body[previewLang]
          : post.body.ua;
      var desc =
        post.excerpt[previewLang] ||
        post.excerpt.ua ||
        post.excerpt.en ||
        excerptFromMarkdown(body);
      $("preview-lang").textContent = previewLang.toUpperCase();
      $("slug-preview").textContent = post.slug
        ? t("slug_preview", { slug: post.slug })
        : "";
      $("preview-title").textContent = post.title || "—";
      $("preview-desc").textContent = desc;
      $("preview-date").textContent = formatDate(post.date);
      $("preview-tags").innerHTML = post.tags
        .map(function (tag) {
          return '<span class="tag">#' + escapeHtml(tag) + "</span>";
        })
        .join("");
      $("preview-body").innerHTML = renderMarkdown(body);
      updateCoverPreview();

      var text = post.body[activeEditorLang] || "";
      var words = text.trim() ? text.trim().split(/\s+/).length : 0;
      $("body-stats").textContent =
        words + " " + t("words") + " · " + text.length + " " + t("chars") + ". ";
    }, 120);
  }

  function draftKey() {
    return editorMode === "edit"
      ? "denyteam-blog-draft-edit-" + $("f-slug").value.trim()
      : "denyteam-blog-draft";
  }

  function clearDraft() {
    try {
      localStorage.removeItem(draftKey());
    } catch (e) {}
  }

  function saveDraft() {
    var post = collectForm();
    if (!post.title && !post.body.ua.trim()) return;
    try {
      localStorage.setItem(draftKey(), JSON.stringify(post));
    } catch (e) {
      return;
    }
    $("draft-status").textContent =
      t("draft_saved") +
      " · " +
      new Date().toLocaleTimeString(DATE_LOCALE[lang], {
        hour: "2-digit",
        minute: "2-digit",
      });
  }

  function insertMarkdown(kind) {
    var textarea = $("f-body-" + activeEditorLang);
    var start = textarea.selectionStart;
    var end = textarea.selectionEnd;
    var selected = textarea.value.slice(start, end);
    var replacement;
    var cursorOffset;
    var selectLength = 0;
    switch (kind) {
      case "bold":
        replacement = "**" + (selected || "text") + "**";
        cursorOffset = selected ? replacement.length : 2;
        selectLength = selected ? 0 : 4;
        break;
      case "italic":
        replacement = "*" + (selected || "text") + "*";
        cursorOffset = selected ? replacement.length : 1;
        selectLength = selected ? 0 : 4;
        break;
      case "h2":
        replacement = "\n## " + (selected || "Heading") + "\n";
        cursorOffset = selected ? replacement.length : 4;
        selectLength = selected ? 0 : 7;
        break;
      case "link":
        replacement = "[" + (selected || "text") + "](https://)";
        cursorOffset = replacement.length - 1;
        break;
      case "image":
        replacement = "![" + (selected || "alt") + "](assets/images/)";
        cursorOffset = replacement.length - 1;
        break;
      case "list":
        replacement =
          "\n" +
          (selected || "Item")
            .split("\n")
            .map(function (line) {
              return "- " + line;
            })
            .join("\n") +
          "\n";
        cursorOffset = selected ? replacement.length : 3;
        selectLength = selected ? 0 : 4;
        break;
      case "quote":
        replacement =
          "\n> " + (selected || "Quote").replace(/\n/g, "\n> ") + "\n";
        cursorOffset = replacement.length;
        break;
      case "code":
        replacement = selected.includes("\n")
          ? "\n```\n" + selected + "\n```\n"
          : "`" + (selected || "code") + "`";
        cursorOffset = selected ? replacement.length : 1;
        selectLength = selected ? 0 : 4;
        break;
      default:
        return;
    }
    textarea.setRangeText(replacement, start, end, "end");
    textarea.focus();
    textarea.setSelectionRange(
      start + cursorOffset,
      start + cursorOffset + selectLength,
    );
    formDirty = true;
    updateEditorLangButtons();
    updatePreview();
    saveDraft();
  }

  function addInlineImage(file) {
    if (!file || !/^image\//.test(file.type || "")) return false;
    if (file.size > 5 * 1024 * 1024) {
      setFormStatus("err", escapeHtml(t("image_too_big")));
      return false;
    }
    var ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!/^(png|jpg|jpeg|webp|gif|svg)$/.test(ext)) {
      ext = (file.type.split("/")[1] || "png").replace("jpeg", "jpg");
      ext = ext.replace("svg+xml", "svg");
    }
    if (ext === "jpeg") ext = "jpg";
    var unique =
      Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    var path = "assets/images/blog/inline-" + unique + "." + ext;
    var alt =
      file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[\[\]]/g, "")
        .trim() || "photo";
    pendingInlineImages.push({
      path: path,
      file: file,
      ext: ext,
      name: file.name,
      objectUrl: URL.createObjectURL(file),
    });
    var textarea = $("f-body-" + activeEditorLang);
    var start = textarea.selectionStart || textarea.value.length;
    var end = textarea.selectionEnd || start;
    var markdown = "\n![" + alt + "](" + path + ")\n";
    textarea.setRangeText(markdown, start, end, "end");
    textarea.focus();
    formDirty = true;
    updateEditorLangButtons();
    updatePreview();
    saveDraft();
    setFormStatus("ok", escapeHtml(t("image_inserted")));
    return true;
  }

  function inlinePathsInPost(post) {
    var found = {};
    ["ua", "en", "de"].forEach(function (code) {
      var matches =
        (post.body[code] || "").match(
          /assets\/images\/blog\/inline-[a-z0-9]+\.[a-z]+/g,
        ) || [];
      matches.forEach(function (path) {
        found[path] = true;
      });
    });
    return Object.keys(found);
  }

  function describeError(err) {
    if (err && err.code === "SLUG_EXISTS") return t("slug_taken");
    if (err && err.status === 401) {
      return "401 — token is invalid or expired. / Токен недійсний або прострочений.";
    }
    if (err && err.status === 403) {
      return "403 — " + (err.message || "forbidden") +
        ". Check Contents: Read and write for Gopdon32/DenyTeam.";
    }
    if (err && err.status === 404) {
      return "404 — repository or file not found, or the token has no access to DenyTeam.";
    }
    return (err && err.message) || String(err);
  }

  function readInlineImages() {
    return Promise.all(
      pendingInlineImages.map(function (inline) {
        return inline.file.arrayBuffer().then(function (buffer) {
          return {
            path: inline.path,
            base64: base64EncodeBytes(new Uint8Array(buffer)),
          };
        });
      }),
    );
  }

  function readPendingImage() {
    if (!pendingImage) return Promise.resolve(null);
    return pendingImage.file.arrayBuffer().then(function (buffer) {
      return {
        ext: pendingImage.ext,
        base64: base64EncodeBytes(new Uint8Array(buffer)),
      };
    });
  }

  function onPublish(event) {
    event.preventDefault();
    if (!auth.verified) {
      resumeEditor = true;
      requireAuth(window.location.hash || "#/new");
      return;
    }
    var token = auth.token;
    var post = collectForm();
    // Title + text is enough: slug and excerpts fill themselves in.
    if (!post.slug && post.title) {
      post.slug = slugify(post.title);
      $("f-slug").value = post.slug;
    }
    ["ua", "en", "de"].forEach(function (code) {
      if (post.body[code].trim() && !post.excerpt[code]) {
        post.excerpt[code] = excerptFromMarkdown(post.body[code]);
        $("f-excerpt-" + code).value = post.excerpt[code];
      }
    });
    // Reflect normalized tags back into the field.
    $("f-tags").value = post.tags.join(", ");

    var errors = validatePost(post);
    clearInvalid();
    if (errors.length) {
      var fieldByError = {
        title_required: "f-title",
        slug_invalid: "f-slug",
        body_required: "f-body-ua",
        date_future: "f-date",
      };
      var firstInvalid = null;
      errors.forEach(function (key) {
        var el = $(fieldByError[key]);
        if (el) {
          el.classList.add("invalid");
          if (!firstInvalid) firstInvalid = el;
        }
      });
      setFormStatus(
        "err",
        errors
          .map(function (key) {
            return escapeHtml(t(key));
          })
          .join("<br>"),
      );
      if (firstInvalid) {
        var advanced = document.querySelector(".blog-advanced");
        if (advanced && advanced.contains(firstInvalid)) {
          advanced.open = true;
        }
        if (firstInvalid.id === "f-body-ua") setEditorLang("ua");
        firstInvalid.focus();
      }
      return;
    }

    var publishBtn = $("publish-btn");
    publishBtn.disabled = true;
    setFormStatus("", escapeHtml(t("publishing")));

    // Inline photos from a restored draft have no file attached anymore:
    // they must either already exist in the repo or be re-inserted.
    var attached = {};
    pendingInlineImages.forEach(function (inline) {
      attached[inline.path] = true;
    });
    var unattached = inlinePathsInPost(post).filter(function (path) {
      return !attached[path];
    });

    Promise.all(
      unattached.map(function (path) {
        return getFileSha(window.fetch.bind(window), token, path);
      }),
    )
      .then(function (shas) {
        if (shas.some(function (sha) { return !sha; })) {
          var err = new Error(t("inline_image_missing"));
          err.code = "INLINE_IMAGE_MISSING";
          throw err;
        }
        return Promise.all([readPendingImage(), readInlineImages()]);
      })
      .then(function (files) {
        return publishPost(
          window.fetch.bind(window),
          token,
          post,
          files[0],
          function (step) {
            setFormStatus(
              "",
              escapeHtml(
                step === "cover"
                  ? t("uploading_cover")
                  : step === "inline"
                    ? t("uploading_images")
                    : t("publishing_post"),
              ),
            );
          },
          files[1],
        );
      })
      .then(function (result) {
        formDirty = false;
        pendingInlineImages = [];
        clearDraft();
        $("draft-status").textContent = "";
        postsLoaded = false;
        var html =
          "<strong>" +
          escapeHtml(editorMode === "edit" ? t("updated") : t("published")) +
          "</strong> " +
          escapeHtml(t("published_note"));
        if (result.commitUrl) {
          html +=
            '<br><a href="' +
            escapeHtml(result.commitUrl) +
            '" target="_blank" rel="noopener">' +
            escapeHtml(t("view_commit")) +
            "</a>";
        }
        html +=
          ' · <a href="#/post/' +
          encodeURIComponent(post.slug) +
          '">' +
          escapeHtml(t("open_post")) +
          "</a>";
        setFormStatus("ok", html);
        if (editorMode === "new") {
          editorMode = "edit";
          $("f-slug").readOnly = true;
          $("delete-btn").hidden = false;
          applyI18n();
        }
      })
      .catch(function (err) {
        if (err && err.code === "INLINE_IMAGE_MISSING") {
          setFormStatus("err", escapeHtml(err.message));
          return;
        }
        if (err && (err.status === 401 || err.status === 403)) {
          saveDraft();
          clearAuth();
          resumeEditor = true;
          requireAuth(window.location.hash || "#/new");
          setFieldStatus("auth-status", "err", t("session_expired"));
          return;
        }
        setFormStatus("err", escapeHtml(t("error_prefix") + describeError(err)));
      })
      .then(function () {
        publishBtn.disabled = false;
      });
  }

  function onDelete() {
    if (!auth.verified) {
      resumeEditor = true;
      requireAuth(window.location.hash || "#/new");
      return;
    }
    var token = auth.token;
    var slug = $("f-slug").value.trim();
    if (!window.confirm(t("delete_confirm"))) return;
    var btn = $("delete-btn");
    btn.disabled = true;
    deletePost(window.fetch.bind(window), token, slug)
      .then(function () {
        postsLoaded = false;
        formDirty = false;
        clearDraft();
        setFormStatus("ok", escapeHtml(t("deleted")));
        setTimeout(function () {
          window.location.hash = "#/";
        }, 1200);
      })
      .catch(function (err) {
        setFormStatus("err", escapeHtml(t("error_prefix") + describeError(err)));
      })
      .then(function () {
        btn.disabled = false;
      });
  }

  /* ----- Routing ----- */

  function showView(name) {
    $("view-list").hidden = name !== "list";
    $("view-post").hidden = name !== "post";
    $("view-editor").hidden = name !== "editor";
    $("view-auth").hidden = name !== "auth";
    if (name !== "post") {
      document.title =
        name === "editor"
          ? t(editorMode === "edit" ? "editor_edit" : "editor_new") +
            " — DenyTeam Blog"
          : name === "auth"
            ? t("auth_title") + " — DenyTeam Blog"
            : "Блог — Denys Salamakhin | DenyTeam";
    }
    updateAuthUI();
  }

  function route() {
    var hash = window.location.hash || "#/";
    var postMatch = hash.match(/^#\/post\/(.+)$/);
    var editMatch = hash.match(/^#\/edit\/(.+)$/);
    if (postMatch) {
      showView("post");
      renderPost(decodeURIComponent(postMatch[1]));
    } else if (editMatch) {
      if (!auth.verified) {
        pendingRoute = hash;
        showView("auth");
        if (authChecking) {
          setFieldStatus("auth-status", "", t("checking"));
        }
        return;
      }
      showView("editor");
      openEditPost(decodeURIComponent(editMatch[1]));
      window.scrollTo(0, 0);
    } else if (hash === "#/new") {
      if (!auth.verified) {
        pendingRoute = hash;
        showView("auth");
        if (authChecking) {
          setFieldStatus("auth-status", "", t("checking"));
        }
        return;
      }
      showView("editor");
      openNewPost();
      window.scrollTo(0, 0);
    } else if (hash === "#/login") {
      if (auth.verified) {
        window.location.hash = pendingRoute || "#/new";
        pendingRoute = null;
        return;
      }
      if (!pendingRoute) pendingRoute = "#/new";
      showView("auth");
      window.scrollTo(0, 0);
      var input = $("auth-token");
      if (input) setTimeout(function () { input.focus(); }, 50);
    } else {
      showView("list");
      loadPosts()
        .then(function () {
          renderTags();
          renderList();
        })
        .catch(function () {
          $("blog-empty").hidden = false;
          $("blog-empty").textContent = t("load_error");
        });
    }
  }

  /* ----- Wiring ----- */

  function init() {
    applyI18n();

    $("lang-switch").addEventListener("click", function () {
      lang = LANG_CYCLE[lang];
      localStorage.setItem("lang", lang);
      applyI18n();
      route();
    });

    $("blog-search").addEventListener("input", function (event) {
      searchTerm = event.target.value;
      renderList();
    });

    $("post-share").addEventListener("click", function () {
      var url = window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () {
          $("post-share").querySelector("span").textContent = t("copied");
          setTimeout(applyI18n, 1600);
        });
      }
    });

    $("f-title").addEventListener("input", function () {
      if (!slugTouched && editorMode === "new") {
        $("f-slug").value = slugify($("f-title").value);
      }
      updatePreview();
      saveDraft();
    });

    $("f-slug").addEventListener("input", function () {
      slugTouched = true;
      setFieldStatus("slug-status", "", "");
      updatePreview();
      saveDraft();
    });

    $("f-tags").addEventListener("blur", function () {
      $("f-tags").value = normalizeTags($("f-tags").value.split(",")).join(", ");
      updatePreview();
      saveDraft();
    });

    $("f-slug").addEventListener("blur", function () {
      var token = auth.verified ? auth.token : "";
      var slug = $("f-slug").value.trim();
      if (!token || !slug || editorMode !== "new") return;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
        setFieldStatus("slug-status", "err", t("slug_invalid"));
        return;
      }
      getFileSha(
        window.fetch.bind(window),
        token,
        "content/blog/" + slug + ".md",
      )
        .then(function (sha) {
          if (sha) setFieldStatus("slug-status", "err", t("slug_taken"));
          else setFieldStatus("slug-status", "ok", t("slug_free"));
        })
        .catch(function () {
          setFieldStatus("slug-status", "", "");
        });
    });

    ["f-date", "f-tags", "f-image", "f-featured"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        if (id === "f-image" && pendingImage) {
          pendingImage = null;
          $("f-image-file").value = "";
        }
        updatePreview();
        saveDraft();
      });
    });

    document.querySelectorAll("[data-excerpt]").forEach(function (el) {
      el.addEventListener("input", function () {
        updatePreview();
        saveDraft();
      });
    });
    document.querySelectorAll("[data-body]").forEach(function (el) {
      el.addEventListener("input", function () {
        updateEditorLangButtons();
        updatePreview();
        saveDraft();
      });
    });

    document.querySelectorAll("[data-editor-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setEditorLang(btn.getAttribute("data-editor-lang"));
      });
    });

    $("preview-toggle").addEventListener("click", function () {
      var panel = $("preview-panel");
      panel.hidden = !panel.hidden;
      $("preview-toggle").setAttribute(
        "aria-expanded",
        panel.hidden ? "false" : "true",
      );
      $("preview-toggle-label").textContent = panel.hidden
        ? t("preview")
        : t("hide_preview");
      if (!panel.hidden) {
        updatePreview();
        if (panel.scrollIntoView) {
          panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }
    });

    document.querySelectorAll("[data-md]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.getAttribute("data-md") === "image") {
          $("inline-image-file").click();
          return;
        }
        insertMarkdown(btn.getAttribute("data-md"));
      });
    });

    $("inline-image-file").addEventListener("change", function (event) {
      Array.prototype.forEach.call(event.target.files || [], addInlineImage);
      event.target.value = "";
    });

    document.querySelectorAll("[data-body]").forEach(function (el) {
      el.addEventListener("paste", function (event) {
        var files = Array.prototype.filter.call(
          (event.clipboardData && event.clipboardData.files) || [],
          function (file) {
            return /^image\//.test(file.type || "");
          },
        );
        if (!files.length) return;
        event.preventDefault();
        files.forEach(addInlineImage);
      });
      el.addEventListener("dragover", function (event) {
        event.preventDefault();
      });
      el.addEventListener("drop", function (event) {
        var files = Array.prototype.filter.call(
          (event.dataTransfer && event.dataTransfer.files) || [],
          function (file) {
            return /^image\//.test(file.type || "");
          },
        );
        if (!files.length) return;
        event.preventDefault();
        files.forEach(addInlineImage);
      });
    });

    $("f-image-file").addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        setFormStatus("err", escapeHtml(t("image_too_big")));
        event.target.value = "";
        return;
      }
      var ext = (file.name.split(".").pop() || "png").toLowerCase();
      if (ext === "jpeg") ext = "jpg";
      pendingImage = {
        file: file,
        ext: ext,
        name: file.name,
        objectUrl: URL.createObjectURL(file),
      };
      $("f-image").value = "";
      setFormStatus(
        "",
        escapeHtml(
          t("image_selected", {
            name: file.name,
            size: Math.round(file.size / 1024),
          }),
        ),
      );
      updateCoverPreview();
    });

    $("auth-form").addEventListener("submit", onLogin);
    $("logout-btn").addEventListener("click", onLogout);
    document.querySelectorAll(".logout-btn").forEach(function (btn) {
      btn.addEventListener("click", onLogout);
    });

    $("cover-remove").addEventListener("click", function () {
      pendingImage = null;
      $("f-image-file").value = "";
      $("f-image").value = "";
      updateCoverPreview();
      updatePreview();
      saveDraft();
    });

    $("excerpt-generate").addEventListener("click", function () {
      var body =
        $("f-body-" + activeEditorLang).value.trim() ||
        $("f-body-ua").value;
      $("f-excerpt-" + activeEditorLang).value =
        excerptFromMarkdown(body);
      updatePreview();
      saveDraft();
    });

    $("discard-btn").addEventListener("click", function () {
      clearDraft();
      formDirty = false;
      fillForm({
        date: new Date().toISOString().slice(0, 10),
        excerpt: {},
        body: {},
        tags: [],
      });
      slugTouched = false;
      setFormStatus("ok", escapeHtml(t("draft_discarded")));
      $("draft-status").textContent = "";
    });

    $("post-form").addEventListener("input", function (event) {
      formDirty = true;
      if (event.target.classList) event.target.classList.remove("invalid");
    });

    window.addEventListener("beforeunload", function (event) {
      if (formDirty && !$("view-editor").hidden) {
        event.preventDefault();
        event.returnValue = "";
      }
    });

    $("f-date").max = new Date().toISOString().slice(0, 10);

    $("post-form").addEventListener("submit", onPublish);
    $("delete-btn").addEventListener("click", onDelete);

    window.addEventListener("hashchange", route);
    window.addEventListener("scroll", function () {
      var max =
        document.documentElement.scrollHeight - window.innerHeight;
      $("progress-bar").style.width =
        (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    });

    updateAuthUI();
    route();
    verifyStoredAuth().then(function (ok) {
      if (ok && pendingRoute) {
        var target = pendingRoute;
        pendingRoute = null;
        if (window.location.hash === target) route();
        else window.location.hash = target;
      } else if (!ok && /^#\/(new|edit\/|login)/.test(window.location.hash)) {
        route();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
