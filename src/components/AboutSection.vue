<script setup>
import AppIcon from './AppIcon.vue'
// Info singkat yang biasanya dicari rekruter (sumber: data di EducationSection)
const facts = [
  { icon: 'graduation', label: 'University', value: 'UPN "Veteran" Jawa Timur' },
  { icon: 'award', label: 'GPA', value: '3.89 / 4.00' },
  { icon: 'mappin', label: 'Based in', value: 'Surabaya, Indonesia' }
]
</script>

<template>
  <section id="about" class="section about">
    <div class="section-inner about-inner">
      <div class="about-text">
        <p class="eyebrow">About</p>
        <h2 class="section-title">A little about me</h2>

        <div class="about-desc">
          <p>
            Information Systems student passionate about <strong>data analytics and fullstack development</strong>,
            with hands-on experience in database systems, application development, and business process analysis.
          </p>
          <p>
            I learn fast and approach every new dataset or tool with curiosity. Through campus organizations and committees,
            I have sharpened my <strong>communication, teamwork, and problem solving</strong>. My goal is to
            <strong>turn data into clear insights</strong> and build reliable applications.
          </p>
        </div>

        <ul class="about-facts">
          <li v-for="f in facts" :key="f.label" class="fact">
            <span class="fact-icon"><AppIcon :name="f.icon" :size="18" /></span>
            <span class="fact-text">
              <small>{{ f.label }}</small>
              <strong>{{ f.value }}</strong>
            </span>
          </li>
        </ul>
      </div>

      <div class="about-photo-wrap">
        <div class="photo-decor" aria-hidden="true">
          <div class="ring ring-1"></div>
          <div class="ring ring-2"></div>
          <div class="blob"></div>
          <div class="dots"></div>
        </div>
          
        <div class="photo-placeholder">
          <span></span>
          <img src="/images/foto.png" alt="Safira Choirun Nisa'" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-inner {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 64px;
  align-items: center;
}

.about-desc {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 580px;
}

.about-desc p {
  font-size: 0.98rem;
  line-height: 1.8;
  color: var(--text-secondary);
}

.about-desc strong {
  font-weight: 600;
  color: var(--text-primary);
}

/* ---------- Quick facts ---------- */
.about-facts {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  max-width: 580px;
}

.fact {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.fact-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
}

.fact-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}

.fact-text small {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.fact-text strong {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
}

@media (max-width: 640px) {
  .about-facts {
    grid-template-columns: 1fr;
  }
}

.about-photo-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 380px;
}

.photo-decor {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.ring {
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid var(--border-strong);
}

.ring-1 {
  width: 320px;
  height: 320px;
  top: 8%;
  left: 50%;
  transform: translateX(-50%);
}

.ring-2 {
  width: 240px;
  height: 240px;
  bottom: 4%;
  left: 42%;
  border-color: var(--blue-dim);
}

.blob {
  position: absolute;
  width: 300px;
  height: 300px;
  top: 18%;
  left: 50%;
  transform: translateX(-50%);
  background: radial-gradient(circle, var(--blue-accent) 0%, transparent 70%);
  opacity: 0.3;
  filter: blur(50px);
  border-radius: 50%;
}

.dots {
  position: absolute;
  width: 140px;
  height: 140px;
  right: 4%;
  bottom: 10%;
  background-image: radial-gradient(var(--blue-accent-soft) 1.5px, transparent 1.5px);
  background-size: 16px 16px;
  opacity: 0.4;
}

.photo-placeholder {
  position: relative;
  z-index:1;
  width: 450px;
  height: 540px;
  border-radius: var(--radius-lg);
  background: transparent;
  
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.photo-placeholder span {
  font-size: 0.85rem;
  color: var(--text-muted);
  padding: 0 20px;
}

@media (max-width: 860px) {
  .about-inner {
    grid-template-columns: 1fr;
    gap: 48px;
  }
  .about-photo-wrap {
    order: -1;
    min-height: 300px;
  }
  .photo-placeholder {
    width: 240px;
    height: 270px;
  }
}

</style>
