export type Weak<Type> = Type | undefined;

export type Flatten<T> = { [K in keyof T]: T[K] };

export type WeakFlatten<T> = Partial<Flatten<T>>;

export type LinkProps = {
  url: string;
  name?: string;
  label?: string;
};
