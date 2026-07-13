<script>
export default {
  onLaunch() {
    // #ifdef MP-WEIXIN
    uni.loadFontFace({
      global: true,
      family: 'BebasNeue',
      source: 'url("https://cdn.jsdelivr.net/gh/AI-Light-Project/Exercise-mini-program@main/fonts/BebasNeue-Regular.ttf")',
      desc: { style: 'normal', weight: 'normal' },
      success() {
        console.log('BebasNeue font loaded')
      },
      fail(err) {
        console.warn('BebasNeue font failed, using fallback', err)
      }
    })
    // #endif
  },
  onShow() {},
  onHide() {}
}
</script>

<style lang="scss">
@import './styles/variables.css';
@import './styles/mixins.scss';

page {
  background-color: var(--c-bg);
  color: var(--c-ink);
  font-family: var(--font-body);
  font-size: 28rpx;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

/* Display title utility */
.title-display {
  font-family: var(--font-display);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.title-xl {
  font-size: 80rpx;
  line-height: 1;
}

.title-lg {
  font-size: 56rpx;
  line-height: 1.1;
}

.title-md {
  font-size: 40rpx;
  line-height: 1.2;
}

.title-sm {
  font-size: 32rpx;
  line-height: 1.3;
  letter-spacing: 0.08em;
}

/* Body text */
.text-body {
  font-family: var(--font-body);
  color: var(--c-ink);
}

.text-muted {
  color: var(--c-muted);
}

.text-accent {
  color: var(--c-accent);
}

/* Page container */
.page-container {
  min-height: 100vh;
  padding: var(--sp-xl);
  box-sizing: border-box;
}

/* Section spacing */
.section-block {
  margin-top: var(--sp-2xl);
}

/* Skeleton loading animation */
.skeleton {
  background: linear-gradient(90deg, var(--c-surface) 25%, var(--c-surface-hover) 50%, var(--c-surface) 75%);
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.5s infinite;
  border-radius: var(--r-md);
}

@keyframes skeleton-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Ellipsis */
.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ellipsis-2 {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* Safe area bottom padding */
.safe-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
