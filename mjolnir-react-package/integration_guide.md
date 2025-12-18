# How to Use Mjolnir in Your Next.js App

I have converted the Mjolnir animation into a self-contained React package. You do not need to edit the complex SVG or animation logic manually.

## 1. Copy the Package
Copy the entire folder `mjolnir-react-package` from your desktop to your Next.js project's `components` folder (or wherever you keep components).

**Recommended Structure:**
```text
/my-nextjs-app
  /components
    /mjolnir-react-package <-- Paste here
      Mjolnir.tsx
      MjolnirSVG.tsx
      mjolnir.module.css
      particleSystem.ts
  /public
    lottie_paths.json      <-- Move this file here!
```

## 2. Install Dependencies
You need to install GSAP in your Next.js project if you haven't already.

```bash
npm install gsap
# or
yarn add gsap
```

## 3. Move Assets
Move the `lottie_paths.json` file from your desktop folder to your Next.js `public/` folder. This is required for the lightning effects to work.

## 4. Usage in a Page
Now you can simply import and use it. It is responsive and will fill its container.

```tsx
import Mjolnir from '@/components/mjolnir-react-package/Mjolnir';

export default function HomePage() {
  return (
    <main style={{ width: '100%', height: '100vh', background: '#0a0a0a' }}>
      
      {/* The component handles its own canvas and animations */}
      <Mjolnir />
      
      {/* Content overlays */}
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 100, pointerEvents: 'none' }}>
        <h1 style={{ color: 'white', textAlign: 'center' }}>VALHALLAS.DEV</h1>
      </div>
      
    </main>
  );
}
```

## Troubleshooting
- **Missing Lightning?** Check that `lottie_paths.json` is in your `public` folder and accessible at `http://localhost:3000/lottie_paths.json`.
- **Styles Broken?** The component uses CSS Modules (`mjolnir.module.css`), so it shouldn't conflict with Tailwind or other global styles.
