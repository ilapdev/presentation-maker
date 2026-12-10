type GradientStop = {
    id: string
    color: string
    position: number
}

type SolidFill = {
    type: 'solid'
    color: string
}

type GradientFill = {
    type: 'gradient'
    gradientType: 'linear' | 'radial'
    stops: GradientStop[]
    angle: number
}

type ImageFill = {
    type: 'image'
    src: string
}

type ColorFill = SolidFill | GradientFill

type Fill = ColorFill | ImageFill

export type {
    GradientStop,
    SolidFill,
    GradientFill,
    ImageFill,
    ColorFill,
    Fill
}