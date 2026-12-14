export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Dependabot inclui tabelas e URLs no corpo; não há limite de largura no
    // Conventional Commits e o wrap manual quebra a renderização no GitHub.
    "body-max-line-length": [0, "always"],
  },
};
