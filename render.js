export function escape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

export function exampleMarkup(result) {
  const item = ({title, text}) => `<li><strong>${escape(title)}</strong>${text === undefined ? '' : '<span>' + escape(text) + '</span>'}</li>`;
  return `<div class="example-metric tone-${result.tone}">
      <span>${escape(result.label)}</span><strong>${escape(result.result)}</strong></div>
    <div class="walkthrough-input"><h3>Sample input</h3><ul>${result.input.map(item).join('')}</ul></div>
    <div class="walkthrough-output"><h3>Demo output</h3><ul>${result.findings.map(item).join('')}</ul></div>`;
}
