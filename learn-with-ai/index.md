---
title: Learn-with-AI
nav:
  order: 3
  tooltip: Interactive learning materials
---

# <i class="fa-solid fa-wand-magic-sparkles"></i> Learn with AI

<p class="lw-lead">AI is changing what learning can look like.</p>

A concept that used to take a textbook chapter and a patient teacher can now become a small interactive page: move a slider, press play, watch what happens, and build the intuition yourself. This page collects the web apps we have created together with AI to explain ideas from cell biology, microscopy, omics, and AI, plus a few made purely for fun. Every app runs directly in your browser, with nothing to install and no account needed. Pick a topic and start exploring. And if you spot a mistake or have an idea for a new app, [let us know]({{ "/contact/" | relative_url }}).

<div class="lw-paths">
  <div>
    <b>Coming from computer science?</b>
    <span>Start with the biology: <a href="{{ '/learn-with-ai/apps/cell-fieldbook/lineage/' | relative_url }}">Lineage explorer</a>, <a href="{{ '/learn-with-ai/apps/primers/cd-markers/' | relative_url }}">CD decoder</a>, <a href="{{ '/learn-with-ai/apps/primers/scopes/' | relative_url }}">Which microscope?</a>, then <a href="{{ '/learn-with-ai/apps/primers/omics/' | relative_url }}">Omics stack</a>.</span>
  </div>
  <div>
    <b>Coming from biology or medicine?</b>
    <span>Start with the AI: <a href="{{ '/learn-with-ai/apps/primers/tokens/' | relative_url }}">What is a token?</a>, <a href="{{ '/learn-with-ai/apps/primers/leakage/' | relative_url }}">Split it right</a>, then <a href="{{ '/learn-with-ai/apps/primers/seg-metrics/' | relative_url }}">Metric bench</a>.</span>
  </div>
  <div>
    <b>Only five minutes?</b>
    <span><a href="{{ '/learn-with-ai/apps/cell-fieldbook/smear/' | relative_url }}">Inspect a real blood smear</a>, or <a href="{{ '/learn-with-ai/apps/cell-fieldbook/markers/' | relative_url }}">match a mystery RNA profile</a>.</span>
  </div>
</div>

The sections below follow the path of a project, from the sample to the model.

<div class="lw-jump">
  <a href="#cells"><b>1</b> Meet the cells</a>
  <a href="#imaging"><b>2</b> Make them visible</a>
  <a href="#molecules"><b>3</b> Measure the molecules</a>
  <a href="#models"><b>4</b> Model with care</a>
  <a href="#more-fun"><i class="fa-solid fa-puzzle-piece"></i> More fun</a>
</div>

{% include section.html %}

<h2 id="cells">1. Meet the cells</h2>

<p class="lw-note">Which cells are in a sample, how they are related, and how biologists tell them apart.</p>

{% include learn-grid.html group="cells" %}

{% include section.html %}

<h2 id="imaging">2. Make them visible</h2>

<p class="lw-note">Microscopes, fluorescent labels and stains: how a cell becomes an image, and what that image can and cannot show.</p>

{% include learn-grid.html group="imaging" %}

{% include section.html %}

<h2 id="molecules">3. Measure the molecules</h2>

<p class="lw-note">Omics and mass spectrometry: reading RNA, proteins, metabolites and lipids, in a tube or across a tissue section.</p>

{% include learn-grid.html group="molecules" %}

{% include section.html %}

<h2 id="models">4. Model with care</h2>

<p class="lw-note">The AI side: how to split data, choose metrics and understand the tools, so that a result still holds on the next patient.</p>

{% include learn-grid.html group="models" %}

{% include section.html %}

<h2 id="more-fun">More fun</h2>

<p class="lw-note">Learning does not stop at science. Languages, math, and tech skills, for kids and grown-ups alike.</p>

<p class="lw-more"><a href="{{ '/learn-with-ai/more-fun/' | relative_url }}">Explore More fun <i class="fa-solid fa-arrow-right"></i></a></p>
