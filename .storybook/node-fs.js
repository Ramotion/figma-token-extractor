// Stands in for node:fs in the browser. The scripts only touch files from their command-line
// part, which never runs in Storybook; reaching these means that guard broke.
const unavailable = (name) => () => {
  throw new Error(`node:fs ${name} is not available in the browser`);
};

export const readFileSync = unavailable('readFileSync');
export const writeFileSync = unavailable('writeFileSync');
