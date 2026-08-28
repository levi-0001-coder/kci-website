/**
 * Module declaration for animejs — no official @types package exists.
 * This silences TS7016 without needing --noImplicitAny to be false.
 */
declare module "animejs" {
  interface AnimeParams {
    targets?: any
    duration?: number
    delay?: number | Function
    endDelay?: number
    easing?: string
    round?: number
    direction?: "normal" | "reverse" | "alternate"
    loop?: number | boolean
    autoplay?: boolean
    update?: (anim: AnimeInstance) => void
    begin?: (anim: AnimeInstance) => void
    complete?: (anim: AnimeInstance) => void
    [prop: string]: any
  }

  interface AnimeInstance {
    play: () => void
    pause: () => void
    restart: () => void
    seek: (time: number) => void
    reverse: () => void
    finished: Promise<void>
    [prop: string]: any
  }

  interface AnimeStatic {
    (params: AnimeParams): AnimeInstance
    stagger: (value: number, opts?: { start?: number; from?: any; direction?: string; easing?: string; grid?: number[] }) => Function
    setDashoffset: (el: SVGElement) => number
    timeline: (params?: AnimeParams) => AnimeInstance
    remove: (targets: any) => void
    get: (targets: any, prop: string) => any
    set: (targets: any, props: object) => void
    running: AnimeInstance[]
  }

  const anime: AnimeStatic
  export default anime
}
