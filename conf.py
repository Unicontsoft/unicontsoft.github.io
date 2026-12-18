# Configuration file for the Sphinx documentation builder.
#
# For the full list of built-in configuration values, see the documentation:
# https://www.sphinx-doc.org/en/master/usage/configuration.html

# -- Project information -----------------------------------------------------
# https://www.sphinx-doc.org/en/master/usage/configuration.html#project-information

project = "Dreem User's Manual"
copyright = "2026 by Unicontsoft"
author = "Unicontsoft"

# -- General configuration ---------------------------------------------------
# https://www.sphinx-doc.org/en/master/usage/configuration.html#general-configuration

extensions = ['myst_parser']

templates_path = ['_templates']
exclude_patterns = ['_build', 'Thumbs.db', '.DS_Store', 'internal/upload']

master_doc = "index"
language = 'bg'

# -- Options for HTML output -------------------------------------------------
# https://www.sphinx-doc.org/en/master/usage/configuration.html#options-for-html-output

html_theme = 'sphinx_book_theme'
# html_logo = "_static/logo-wide.svg"
html_title = "Unicontsoft Dreem"
# Left menu without the title (the site's header has the logo)
html_sidebars = {"**": ["sbt-sidebar-nav.html"]}
# html_copy_source = True
html_favicon = "_static/favicon.ico"
html_last_updated_fmt = ""

html_static_path = ['_static']
html_css_files = ["tweaks.css", "site/site.css"]
html_js_files = ["site/site.js", "docs.js"]

# Address of the site and the PDF manual, for the header and footer links
html_context = {
    "site_url": "https://www.unicontsoft.com/",
    "manual_pdf_url": "https://raw.githubusercontent.com/Unicontsoft/unicontsoft.github.io/pdfs/manual.pdf",
}

html_theme_options = {
    "show_prev_next": False,   # no Previous / Next links under the page
    "path_to_docs": ".",
    "repository_url": "https://github.com/Unicontsoft/unicontsoft.github.io",
    "repository_branch": "master",
    "use_repository_button": False,
    "navigation_with_keys" : True,
    # "home_page_in_toc": True,
    # "use_edit_page_button": True,
    "use_source_button": False,
    "use_fullscreen_button": False,
    # "use_issues_button": True,
    # "use_repository_button": True,
    "use_download_button": False,
    "use_sidenotes": True,
    "toc_title": "На страницата",
    "show_toc_level": 2,
    "secondary_sidebar_items": [],   # no "На страницата" column: more room for the text
    "collapse_navigation": False,
    "show_navbar_depth": 1,
    # no theme footer (the site's footer is used)
    "footer_content_items": [],
    # "announcement": '<div class="bd-header-announcement__content">Test</div>',
    "external_links": [
      {"name": "link-one-name", "url": "https://<link-one>"},
      {"name": "link-two-name", "url": "https://<link-two>"}
    ]
}

# -- Options for rinohtype PDF output -------------------------------------
# , logo='_static/rinohtype_logo.pdf'
rinoh_documents = [
    dict(doc='guide/erp/000-index', target='manual', title='Ръководство на потребителя', subtitle='версия 2.0',
         author='Униконт Софт ООД', toctree_only=False,
         template='manual.rtt'),
]

myst_enable_extensions = [
    "amsmath",
    "attrs_inline",
    "colon_fence",
    "deflist",
    "dollarmath",
    "fieldlist",
    "html_admonition",
    "html_image",
    # "linkify",
    "replacements",
    "smartquotes",
    "strikethrough",
    "substitution",
    "tasklist",
]

myst_heading_anchors = 3

# -- Hidden pages --------------------------------------------------------------
# Pages in these folders are published but not linked from the menu and not indexed by search

HIDDEN_DIRS = ('internal/',)

def _hide_docs(app, doctree):
    docname = app.env.docname
    if docname.startswith(HIDDEN_DIRS):
        meta = app.env.metadata.setdefault(docname, {})
        meta['orphan'] = True
        meta['nosearch'] = True

# Files in internal/upload are published as-is under /internal/upload/ (not processed by Sphinx)

HIDDEN_FILES_DIR = 'internal/upload'

def _copy_hidden_files(app, exception):
    import os
    import shutil
    if exception is None and app.builder.format == 'html':
        src = os.path.join(app.srcdir, HIDDEN_FILES_DIR)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(app.outdir, HIDDEN_FILES_DIR), dirs_exist_ok=True)

# Landing page internal/index lists files in internal/upload in place of this marker

HIDDEN_FILES_MARKER = '<!-- upload-files -->'

def _list_hidden_files(app, docname, source):
    import os
    from html import escape
    from urllib.parse import quote
    if docname != 'internal/index':
        return
    src = os.path.join(app.srcdir, HIDDEN_FILES_DIR)
    names = sorted(n for n in os.listdir(src) if not n.startswith('.')) if os.path.isdir(src) else []
    if names:
        items = ''.join('<li><a href="upload/%s">%s</a></li>' % (quote(n), escape(n)) for n in names)
        html = '<ul>%s</ul>' % items
    else:
        html = '<p>Няма качени файлове.</p>'
    source[0] = source[0].replace(HIDDEN_FILES_MARKER, html)

# Home page: the latest news and blog posts, from their dated file names

def _latest(app, pagename, folder, count):
    import datetime, re
    items = []
    for doc in sorted(app.env.found_docs, reverse=True):
        m = re.match(folder + r'/(\d{4})(\d{2})(\d{2})', doc)
        if not m or doc.startswith(HIDDEN_DIRS):
            continue
        day = datetime.date(*map(int, m.groups()))
        items.append({"url": app.builder.get_relative_uri(pagename, doc), "title": app.env.titles[doc].astext().strip(),
                      "date": day.strftime("%d.%m.%Y"), "new": not items and (datetime.date.today() - day).days <= 7})   # only the newest one, up to 7 days old
        if len(items) == count:
            break
    return items

def _home_context(app, pagename, templatename, context, doctree):
    if pagename in ("index", "internal/dreem"):
        context["home_news"] = _latest(app, pagename, "news", 3)
        context["home_blog"] = _latest(app, pagename, "blog", 3)

def setup(app):
    app.connect('html-page-context', _home_context)
    app.connect('source-read', _list_hidden_files)
    app.connect('doctree-read', _hide_docs)
    app.connect('build-finished', _copy_hidden_files)
