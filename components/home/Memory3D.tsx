import styles from './Memory3D.module.css';

// A CSS-3D stack of memory slots. The `score` slot slides out holding 10.
export default function Memory3D() {
  return (
    <div className={styles.stage} role="img" aria-label="3D view of memory: the score slot slides out holding the value 10">
      <div className={styles.stack}>
        <div className={`${styles.slot} ${styles.free}`} style={{ transform: 'translateZ(0)' }}>0x7ffe56 · free</div>
        <div className={`${styles.slot} ${styles.active}`}>
          0x7ffe5a · <b>score</b>
          <span className={styles.value}>10</span>
          <span className={styles.bits}>00001010</span>
        </div>
        <div className={`${styles.slot} ${styles.free}`} style={{ transform: 'translateZ(88px)' }}>0x7ffe5e · free</div>
      </div>
    </div>
  );
}
