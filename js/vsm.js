(function () {
  'use strict';
  const maps = [
    { name: 'Current State Value Stream Map | 2026.11.05', icon: 'CS', description: 'Explore the current process flow, activities and opportunities for improvement.', video: 'VSM/Current state VSM/ABM_Current_State_VSM_Readable.mp4', pdf: 'VSM/Current state VSM/Current state VSM ABM.pdf' },
    { name: 'Future State Value Stream Map | 2029.11.05', icon: 'FS', description: 'Explore the planned future process and improvement targets.', video: 'VSM/Future state VSM/ABM_Future_State_VSM_Readable.mp4', pdf: 'VSM/Future state VSM/Future state VSM ABM - Copy.pdf' },
    { name: 'Action Plan | 2029.11.05', icon: 'AP', description: 'Access the Pillarwise Action Plan.', documents: [
      { name: 'Pillarwise Action Plan', path: 'VSM/Action Plan/Pillarwise Action Plan.pdf', type: 'PDF', showInManuals: false },
      { name: 'Supplier Manual', path: 'VSM/Action Plan/Supplier Manual.pdf', type: 'PDF' },
      { name: 'Supply Chain Improvement', path: 'VSM/Action Plan/Supply Chain Improvement.pdf', type: 'PDF' },
      { name: 'Kaizen Manual', path: 'VSM/Action Plan/Kaizen Manual.pdf', type: 'PDF' },
      { name: 'Talent Management Manual', path: 'VSM/Action Plan/Talent Management Manual.pdf', type: 'PDF' },
      { name: 'QNFP', path: 'VSM/Action Plan/QNFP.xlsx', type: 'Excel' },
      { name: 'Department wise Skill Matrix', path: 'VSM/Action Plan/Skill Evaluation format.zip', type: 'ZIP', description: 'Download the department wise skill matrix files as a ZIP archive.' },
      { name: 'Daily Production Management System', path: 'VSM/Action Plan/Tracking Board, Improvement Board, IC & PC Cards.zip', type: 'ZIP', description: 'Download the tracking board, improvement board, and IC & PC cards as a ZIP archive.' },
      { name: 'TPM Audit Format', path: 'VSM/Action Plan/TPM Audit Format.pdf', type: 'PDF' },
      { name: 'SOP of LOTO System', path: 'VSM/Action Plan/ABM Loto system.pdf', type: 'PDF' },
      { name: 'Pasting,Casting,COS & BM Stacher Health Check Sheets', path: 'VSM/Action Plan/Health check sheets.xlsx', type: 'Excel', buttonLabel: 'Download Excel' },
      { name: 'SMED Worksheet', path: 'VSM/Action Plan/Smed Work Sheet.pdf', type: 'PDF' }
    ] }
  ];
  const grid = document.getElementById('vsmGrid');
  const resources = document.body.dataset.resourceView === 'manuals'
    ? maps.flatMap(map => (map.documents || [])
      .filter(document => document.showInManuals !== false)
      .map(document => ({
        name: document.name,
        icon: document.type === 'Excel' ? 'XLSX' : document.type,
        description: document.description || (document.type === 'PDF' ? 'Open this PDF document in a new tab.' : document.type === 'ZIP' ? 'Download these files as a ZIP archive.' : 'Download this Excel workbook.'),
        documents: [document]
      })))
    : maps.map(map => map.documents ? { ...map, documents: map.documents.filter(document => document.showInManuals === false) } : map);
  const dialog = document.getElementById('vsmPlayer');
  const video = document.getElementById('vsmVideo');
  function render() {
    const query = document.getElementById('vsmSearch').value.trim().toLowerCase();
    grid.replaceChildren();
    const visible = resources.filter(map => [map.name, ...(map.documents || []).map(document => document.name)].join(' ').toLowerCase().includes(query));
    visible.forEach(map => {
      const card = document.createElement('article');
      card.className = 'dashboard-card';
      card.innerHTML = `<div class="card-accent"></div><div class="card-body"><div class="card-top"><div class="dashboard-icon">${map.icon}</div><span class="status-badge ${map.video || map.pdf ? 'available' : 'unavailable'}">${map.video || map.pdf ? 'Available' : 'Coming soon'}</span></div><h3>${map.name}</h3><p>${map.description}</p><div class="card-action"><button type="button" class="open-dashboard ${map.video ? 'enabled' : 'disabled'}" ${map.video ? '' : 'disabled'}>${map.video ? 'Watch Video →' : 'Video coming soon'}</button>${map.pdf ? `<a class="snapshot-dashboard vsm-pdf" href="${encodeURI(map.pdf)}" target="_blank" rel="noopener" aria-label="View PDF: ${map.name} (opens in new tab)">View PDF ↗</a>` : '<button class="open-dashboard disabled" disabled>PDF coming soon</button>'}</div></div>`;
      if (map.documents) {
        const badge = card.querySelector('.status-badge');
        badge.className = 'status-badge available';
        badge.textContent = 'Available';
        card.querySelector('.card-action').innerHTML = map.documents.map(document =>
          `<a class="snapshot-dashboard vsm-pdf" href="${encodeURI(document.path)}" ${document.type === 'PDF' ? 'target="_blank" rel="noopener"' : 'download'} aria-label="${document.type === 'PDF' ? 'View' : 'Download'} ${document.name} (${document.type}${document.type === 'PDF' ? ', opens in new tab' : ''})">${document.buttonLabel || `${document.name} (${document.type}) ${document.type === 'PDF' ? '↗' : '↓'}`}</a>`
        ).join('');
      }
      if (map.video) card.querySelector('button').addEventListener('click', () => {
        document.getElementById('vsmPlayerTitle').textContent = map.name;
        video.src = encodeURI(map.video);
        dialog.showModal();
        video.play().catch(() => {});
      });
      grid.appendChild(card);
    });
    document.getElementById('vsmCount').textContent = `${visible.length} resource${visible.length === 1 ? '' : 's'}`;
    document.getElementById('vsmEmpty').hidden = visible.length > 0;
  }
  document.getElementById('vsmClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
  document.getElementById('vsmSearch').addEventListener('input', render);
  render();
})();
