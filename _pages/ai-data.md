---
title: "Work & Projects"
kicker: "Technical Archive"
permalink: /ai-data/
classes: wide
show_closing_cta: true
excerpt: "Documented data science, machine learning, statistical testing, EDA, dashboard, and applied AI projects by Muhammad Abdulsalam."
---

<p class="page-intro">
Datasets, notebooks, models, statistical studies, dashboards, applied AI systems, and developer tools — documented with their approach, trade-offs, and honest status labels.
</p>

{% assign projects = site.projects | sort: "date" | reverse %}
{% assign ai_projects = projects | where: "field", "AI" %}
{% assign ml_projects = projects | where: "field", "ML" %}
{% assign eda_projects = projects | where: "field", "EDA" %}
{% assign stats_projects = projects | where: "field", "Stats" %}
{% assign tool_projects = projects | where: "field", "Tool" %}

{% if projects.size > 0 %}
  <div class="project-tabs">
    <input type="radio" id="projects-all" name="project-tabs" checked>
    <input type="radio" id="projects-ai" name="project-tabs">
    <input type="radio" id="projects-ml" name="project-tabs">
    <input type="radio" id="projects-eda" name="project-tabs">
    <input type="radio" id="projects-stats" name="project-tabs">
    <input type="radio" id="projects-tool" name="project-tabs">

    <div class="project-tab-nav" aria-label="Filter projects by category">
      <label for="projects-all">All <span>{{ projects.size }}</span></label>
      <label for="projects-ml">Machine Learning <span>{{ ml_projects.size }}</span></label>
      <label for="projects-eda">EDA &amp; Dashboards <span>{{ eda_projects.size }}</span></label>
      <label for="projects-ai">Applied AI &amp; LLMs <span>{{ ai_projects.size }}</span></label>
      <label for="projects-stats">Statistics &amp; A/B <span>{{ stats_projects.size }}</span></label>
      <label for="projects-tool">Tools &amp; APIs <span>{{ tool_projects.size }}</span></label>
    </div>

    <div class="project-tab-panels">
      <section class="project-panel project-panel--all">
        <div class="project-list">
          {% for project in projects %}
            {% include project-archive-card.html project=project %}
          {% endfor %}
        </div>
      </section>

      <section class="project-panel project-panel--ai">
        <div class="project-list">
          {% for project in ai_projects %}
            {% include project-archive-card.html project=project %}
          {% endfor %}
        </div>
      </section>

      <section class="project-panel project-panel--ml">
        <div class="project-list">
          {% for project in ml_projects %}
            {% include project-archive-card.html project=project %}
          {% endfor %}
        </div>
      </section>

      <section class="project-panel project-panel--eda">
        <div class="project-list">
          {% for project in eda_projects %}
            {% include project-archive-card.html project=project %}
          {% endfor %}
        </div>
      </section>

      <section class="project-panel project-panel--stats">
        <div class="project-list">
          {% for project in stats_projects %}
            {% include project-archive-card.html project=project %}
          {% endfor %}
        </div>
      </section>

      <section class="project-panel project-panel--tool">
        <div class="project-list">
          {% for project in tool_projects %}
            {% include project-archive-card.html project=project %}
          {% endfor %}
        </div>
      </section>
    </div>
  </div>
{% else %}
  <p>Projects are being curated.</p>
{% endif %}

## Workbench Scope

| Track | Focus |
| --- | --- |
| **Machine Learning** | Supervised learning, clustering, dimensionality &amp; feature reduction, NLP, recommenders, and computer vision. |
| **EDA &amp; Dashboards** | Data wrangling, exploratory investigation, Tableau dashboards, and stakeholder-facing visual storytelling. |
| **Applied AI &amp; LLMs** | RAG assistants, voice ordering systems, document extraction, n8n/LangChain workflows, and grounded evaluation. |
| **Statistics &amp; A/B** | Frequentist and Bayesian A/B testing, observational vs. experimental reasoning, and partial correlation. |
| **Tools &amp; APIs** | Reusable Python packages (`M-Ana`), bounded web/PDF crawlers, FastAPI/Flask services, and Streamlit apps. |

<script>
(function () {
  function syncProjectTabFromHash() {
    var key = (window.location.hash || "").replace("#", "").toLowerCase();
    var valid = ["all", "ai", "ml", "eda", "stats", "tool"];
    if (valid.indexOf(key) !== -1) {
      var input = document.getElementById("projects-" + key);
      if (input) input.checked = true;
    }
  }
  syncProjectTabFromHash();
  window.addEventListener("hashchange", syncProjectTabFromHash);
})();
</script>
