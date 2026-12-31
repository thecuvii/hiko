// Chart readings also appear outside the dashboard's LazyMotion boundary, so they load the same features.
export const loadChartMotionFeatures = () =>
  import('@/components/layout/dashboard-motion-features').then((loaded) => loaded.dashboardMotionFeatures)
