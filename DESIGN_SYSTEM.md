# 🎨 UI/UX & Design System Guide

## ✨ Design Principles Applied

### 1. **Professional & Modern**
- Clean minimalist design
- Enterprise-grade components
- Consistent spacing (8px grid system)
- Refined typography with Poppins + Inter

### 2. **Performance Optimized**
- Smooth animations (easeOut transitions)
- GPU-accelerated transforms
- Lazy loading images
- No unnecessary re-renders

### 3. **Accessibility First**
- WCAG 2.1 AA compliant
- Proper heading hierarchy
- Semantic HTML
- Keyboard navigation support
- Focus states on all interactive elements

### 4. **Mobile Responsive**
- Mobile-first approach
- Touch-friendly buttons (48px minimum)
- Optimized for all screen sizes
- Flexible layouts with Tailwind

---

## 🎯 Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| **Primary** | #253894 | Buttons, headers, primary actions |
| **Primary Dark** | #1d2d7a | Hover states, active states |
| **Primary Light** | #3a4ba8 | Backgrounds, hover effects |
| **Accent** | #63A900 | Highlights, success states |
| **Accent Dark** | #4a7f00 | Hover states for accent |
| **Text** | #1e293b | Body text, primary content |
| **Text Secondary** | #64748b | Secondary text, descriptions |
| **Border** | #e2e8f0 | Card borders, dividers |
| **Background Light** | #f8fafc | Subtle backgrounds |

---

## 📐 Spacing System

```
xs: 4px (0.25rem)
sm: 8px (0.5rem)
md: 16px (1rem)
lg: 24px (1.5rem)
xl: 32px (2rem)
2xl: 48px (3rem)
3xl: 64px (4rem)
4xl: 96px (6rem)
```

Use consistently for:
- Padding inside components
- Margins between sections
- Gaps between elements

---

## 🔤 Typography

### Font Stack
```
Headings: Poppins + Inter (font-weight: 700-900)
Body: Inter (font-weight: 400-500)
```

### Sizes
```
H1: 3.5rem (56px) on mobile → 4.5rem (72px) on desktop
H2: 2rem (32px) on mobile → 2.25rem (36px) on desktop
H3: 1.5rem (24px) on mobile → 1.875rem (30px) on desktop
Body: 1rem (16px)
Small: 0.875rem (14px)
Tiny: 0.75rem (12px)
```

### Line Heights
- Headings: 1.1-1.3
- Body: 1.6
- Small: 1.5

---

## 🎨 Component Patterns

### Button States
```
Normal → Hover → Active → Disabled
```

**All buttons should have:**
- Smooth color transitions (300ms)
- Hover elevation/shadow
- Active scale (95%)
- Disabled opacity (50%)

### Card Interactions
```
Resting → Hover → Pressed
```

**Cards should:**
- Scale slightly on hover (1.02)
- Increase shadow depth
- Border color change (optional)
- Smooth transitions (300-500ms)

---

## 🎬 Animation Guidelines

### Easing Functions
- **fadeIn**: opacity 0 → 1 (600ms)
- **slideUp**: translateY 20px → 0 (600ms)
- **slideInRight**: translateX -20px → 0 (600ms)
- **scale**: scale 0.95 → 1 (500ms)

### Timing
```
Micro interactions: 150-200ms
Component animations: 300-500ms
Page transitions: 600-800ms
Background animations: 2000ms+
```

### Best Practices
- ✅ Use transform over position
- ✅ Use GPU acceleration
- ✅ Stagger child animations
- ✅ Respect prefers-reduced-motion
- ❌ Avoid jerky animations
- ❌ Don't overuse motion

---

## 🎯 Button Guide

### Primary Button
```tsx
<button className="btn btn-primary btn-lg">
  Action
  <ArrowRight size={20} />
</button>
```
- Use for main CTAs
- Never more than 1-2 per section

### Secondary Button
```tsx
<button className="btn btn-secondary">
  Secondary Action
</button>
```
- Use for alternative actions
- Same visual weight but different color

### Ghost Button
```tsx
<button className="btn btn-ghost">
  Learn More
</button>
```
- Use for tertiary actions
- Minimal visual weight

### Outline Button
```tsx
<button className="btn btn-outline">
  Cancel
</button>
```
- Use when de-emphasis needed

---

## 🎨 Card System

### Standard Card
```tsx
<div className="card">
  <div className="card-content p-6">
    Content here
  </div>
</div>
```

### Interactive Card (Hover Effect)
```tsx
<div className="card card-hover">
  <div className="card-content">
    Hoverable content
  </div>
</div>
```

### Featured Card
```tsx
<div className="card border-[#63A900]">
  Special content
</div>
```

---

## 📱 Responsive Breakpoints

```
Mobile (xs):    < 640px
Tablet (sm):    640px - 768px
Desktop (md):   768px - 1024px
Large (lg):     1024px - 1280px
Extra (xl):     1280px+
```

### Grid System
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3-4 columns

---

## ✨ Glass Morphism

### Standard Glass
```tsx
<div className="glass rounded-2xl p-6">
  Content
</div>
```

### Dark Glass
```tsx
<div className="glass-dark rounded-2xl p-6">
  Content
</div>
```

---

## 🌈 Gradient Usage

### Text Gradient
```tsx
<span className="text-gradient">
  Gradient Text
</span>
```

### Background Gradient
```tsx
<div className="bg-gradient">
  Gradient Background
</div>
```

---

## 🎯 Input Field Best Practices

```tsx
<input 
  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#253894] focus:ring-2 focus:ring-[#253894]/20"
  placeholder="Enter text..."
/>
```

**Features:**
- ✅ Clear focus state (ring)
- ✅ Proper padding for touch
- ✅ Smooth transitions
- ✅ Error state support

---

## 🔔 Badge System

### Primary Badge
```tsx
<span className="badge badge-primary">
  New
</span>
```

### Accent Badge
```tsx
<span className="badge badge-accent">
  Featured
</span>
```

### Status Badges
```tsx
<span className="badge badge-success">Approved</span>
<span className="badge badge-warning">Pending</span>
```

---

## 🎬 Animation Presets

### Stagger Container (for lists)
```tsx
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
}
```

### Item Variants
```tsx
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT }
  }
}
```

---

## 📊 Section Layout Pattern

```tsx
<section className="py-20 lg:py-28 bg-white">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="max-w-3xl mb-12">
      <h2 className="text-4xl font-black mb-4">Title</h2>
      <p className="text-xl text-slate-600">Description</p>
    </div>
    
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Content Grid */}
    </div>
  </div>
</section>
```

---

## 🎨 Dark Mode (Future Ready)

All components support dark mode via CSS variables. Use:
```css
@media (prefers-color-scheme: dark) {
  /* Dark mode styles */
}
```

---

## ✅ Quality Checklist

Before shipping a component:

- [ ] Mobile responsive (all breakpoints)
- [ ] Touch-friendly (min 48px buttons)
- [ ] Keyboard accessible (Tab, Enter)
- [ ] Focus states visible
- [ ] Animations smooth (60fps)
- [ ] Images optimized
- [ ] Color contrast WCAG AA
- [ ] Semantic HTML
- [ ] No console errors
- [ ] Performance tested

---

## 🚀 Common Patterns

### Hero Section
- Large headline (H1)
- Supporting text
- 1-2 CTAs
- Background visual
- Animated entrance

### Card Grid
- Consistent sizing
- Hover effects
- Clear hierarchy
- Shadow depth
- Staggered animations

### Navigation
- Clear hierarchy
- Active states
- Mobile hamburger
- Language switcher
- Fixed positioning

### Form Section
- Clear labels
- Helper text
- Error states
- Success feedback
- Progressive disclosure

---

## 📚 Further Reading

- [Tailwind CSS Docs](https://tailwindcss.com)
- [Framer Motion Docs](https://www.framer.com/motion)
- [Web.dev Design Systems](https://web.dev)
- [Material Design 3](https://m3.material.io)

---

**Last Updated:** January 28, 2026
**Design System Version:** 1.0
