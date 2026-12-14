export function alignedEquations(equations: string[]) {
  return `\\begin{aligned}${equations.join(' \\\\ ')}\\end{aligned}`;
}

function alignable(math: string) {
  let groupDepth = 0;
  for (let i = 0; i < math.length; i++) {
    const char = math[i];
    if (char === '\\' && (math[i + 1] === '{' || math[i + 1] === '}')) {
      i++;
      continue;
    }
    if (char === '{') groupDepth++;
    if (char === '}') groupDepth--;
    if (groupDepth === 0 && math.startsWith(' = ', i)) {
      return `${math.slice(0, i)} &= ${math.slice(i + 3)}`;
    }
  }
  return null;
}

export function alignStepMath(math: string[]) {
  const blocks: string[] = [];
  let equations: string[] = [];
  const flush = () => {
    if (equations.length > 1) blocks.push(alignedEquations(equations));
    else if (equations.length) blocks.push(equations[0].replace(' &= ', ' = '));
    equations = [];
  };
  for (const expression of math) {
    const equation = expression.startsWith('\\begin{aligned}') ? null : alignable(expression);
    if (equation) equations.push(equation);
    else {
      flush();
      blocks.push(expression);
    }
  }
  flush();
  return blocks;
}
