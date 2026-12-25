# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, tradução, acessibilidade, ideia de missão).
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`.
3. Rode `node testes/e2e.js` com a página servida localmente. Os checks `conteudo` e `avancado` do CI precisam passar. Se mexer numa missão avançada, rode também `node --test testes/avancado.test.mjs` e atualize a conta correspondente em `testes/avancado_confere.py`.

Regras de conteúdo: todo texto em português e inglês (`data-pt` e `data-en`); rigor matemático acima de efeito visual (visualização não é prova); nunca apresentar a concha como prova da proporção áurea; linguagem simples, pensada para quem tem só a aritmética da escola.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
