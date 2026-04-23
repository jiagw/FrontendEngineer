
function add(a, b) {
    const len1 = (a.toString().split('.')[1] || '').length;
    const len2 = (b.toString().split('.')[1] || '').length;
    const maxLen = Math.max(len1, len2);
    const factor = 10 ** maxLen;
    return (Math.round(a * factor) + Math.round(b * factor)) / factor;
  }