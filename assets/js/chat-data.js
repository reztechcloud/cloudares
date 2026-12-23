---
layout: null
---
window.chatData = {
  start: {{ site.data.chat.start | jsonify }},
  fallback: {{ site.data.chat.fallback | jsonify }},
  suggestions: {{ site.data.chat.suggestions | jsonify }},
  phone: {{ site.phone | jsonify }},
  phoneLink: {{ site.phone_link | jsonify }},
  email: {{ site.email | jsonify }},
  offices: {{ site.data.offices | jsonify }},
  services: { {% for s in site.data.services %}{% assign p = site.pages | where: "name", s.page | first %}
    {{ s.page | jsonify }}: { name: {{ s.name | jsonify }}, short: {{ s.short | jsonify }}, offers: [{% for o in p.offers %}{{ o.name | jsonify }}{% unless forloop.last %}, {% endunless %}{% endfor %}] }{% unless forloop.last %},{% endunless %}{% endfor %}
  },
  topics: {{ site.data.chat.topics | jsonify }}
};
