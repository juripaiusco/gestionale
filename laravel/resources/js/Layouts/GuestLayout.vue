<script setup>
const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
</script>

<template>
    <div class="auth-split">
        <aside class="auth-split__brand">
            <div class="brand-logo-wrap">
                <span class="brandmark">
                    <span class="sb-brand-mark" style="width: 56px; height: 56px; font-size: 26px">{{ appName.charAt(0) }}</span>
                </span>
            </div>
            <div class="brand-copy">
                <h2 class="brand-headline">Il lavoro, <span class="hl">sotto controllo.</span></h2>
                <p class="brand-sub">
                    Clienti, progetti, pacchetti ore e scadenze in un unico posto.
                </p>
            </div>
            <div class="brand-foot">© 2026 {{ appName }}</div>
        </aside>
        <div class="auth-split__form">
            <div class="mobile-logo">
                <span class="brandmark">
                    <span class="sb-brand-mark" style="width: 72px; height: 72px; font-size: 26px">{{ appName.charAt(0) }}</span>
                </span>
            </div>
            <slot />
        </div>
    </div>
</template>

<style scoped>
/* Shell pagina auth — layout "split" del design ripreso da FaPer3 */
.auth-split {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1.05fr 1fr;
    background: var(--bg-surface);
}
.auth-split__brand {
    position: relative;
    background: var(--bg-brand);
    color: var(--fg-on-dark);
    padding: 56px 64px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
}
.auth-split__brand::after {
    content: "";
    position: absolute;
    right: -120px;
    bottom: -140px;
    width: 460px;
    height: 460px;
    border-radius: 50%;
    background: radial-gradient(circle at 30% 30%, rgba(56, 189, 248, .40), rgba(56, 189, 248, 0) 70%);
    pointer-events: none;
}
.auth-split__form {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 24px;
    background: var(--bg-canvas);
}

.brandmark {
    display: block;
}
.brandmark img {
    display: block;
}
.brand-logo-wrap,
.brand-copy,
.brand-foot {
    position: relative;
    z-index: 1;
}
.brand-headline {
    font-size: clamp(1.9rem, 3vw, 2.6rem);
    font-weight: var(--w-extrabold);
    line-height: 1.12;
    letter-spacing: -0.02em;
    margin: 18px 0 0;
    max-width: 13ch;
    color: var(--fg-on-dark);
}
.brand-headline .hl {
    color: var(--sky);
}
.brand-sub {
    margin: 18px 0 0;
    font-size: var(--text-base);
    line-height: 1.6;
    color: color-mix(in srgb, #fff 72%, transparent);
    max-width: 34ch;
}
.brand-channels {
    display: flex;
    gap: 12px;
    margin-top: 30px;
}
.brand-channels i {
    width: 42px;
    height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius);
    background: rgba(255, 255, 255, .08);
    color: #fff;
}
.brand-foot {
    font-size: var(--text-xs);
    color: color-mix(in srgb, #fff 50%, transparent);
}

.mobile-logo {
    display: none;
    flex-direction: column;
    align-items: center;
    margin-bottom: 28px;
}

@media (max-width: 860px) {
    .auth-split {
        grid-template-columns: 1fr;
    }
    .auth-split__brand {
        display: none;
    }
    .auth-split__form {
        background: var(--bg-canvas);
        padding: 48px 20px 40px;
    }
    .mobile-logo {
        display: flex;
    }
}
</style>
