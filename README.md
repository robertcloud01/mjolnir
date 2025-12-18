# Mjölnir - Divine Artifact 🔨⚡

Animação interativa do martelo Mjölnir com efeitos visuais premium.

## 🚀 Deploy

Este projeto está pronto para deploy no Vercel como site estático.

**URL de Deploy:** https://github.com/robertcloud01/mjolnir

## ✨ Features

- **Intro Animado**: Martelo caindo do céu com impacto
- **Efeitos de Áudio**: Som de queda, impacto, raios e aura ambiente
- **Animação no Hover**: Brilho elétrico no título ao passar mouse na runa
- **Partículas de Fundo**: Sistema de partículas ambiente
- **Lightning Effects**: Raios dinâmicos com Lottie
- **Scroll Animations**: Efeitos ativados com scroll usando GSAP

## 🎮 Como Usar

1. Abra `index.html` no navegador
2. Clique na runa para iniciar (unlock de áudio)
3. Passe o mouse na runa para ver o efeito de brilho
4. Role a página para ativar os efeitos do Mjölnir

## 📦 Estrutura

```
/
├── index.html          # Página principal
├── style.css           # Estilos
├── script.js           # Lógica principal
├── lottie_paths.json   # Dados dos raios
├── components/         # Componentes React (opcional)
└── mjolnir-react-package/ # Pacote React (opcional)
```

## 🔧 Tecnologias

- **HTML/CSS/JavaScript** (Vanilla)
- **GSAP** (Animações e ScrollTrigger)
- **Web Audio API** (Sistema de som)
- **Canvas** (Partículas)

## 📝 Notas

- Todos os arquivos de áudio devem estar na pasta `components/Mjolnir/hooks/`
- Os SVGs do martelo estão em `mjolnir_separated.svg` e `mjolnir_clean.svg`
- O projeto funciona 100% client-side, sem backend necessário
