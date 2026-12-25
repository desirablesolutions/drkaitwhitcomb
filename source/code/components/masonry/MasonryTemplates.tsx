import type { CalloutItem, ContactItem, DataItem, HeaderItem, ImageItem, TextItem } from "@/typings";
import Image from "@/components/image";
import Item from "@/components/masonry/MasonryItem";
import ArrowSVG from "@/components/svg/arrowsvg";
import { useConfiguration } from "@/hooks/useConfiguration";

function CopyFieldButton({
  value,
  label,
  className = "",
}: {
  value: string;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-copy-field
      data-copy-value={value}
      data-copy-label={label}
      data-copy-state="idle"
      title={`Click to copy ${label}: ${value}`}
      aria-label={`Copy ${label} ${value}`}
      className={`cursor-pointer touch-manipulation underline-offset-4 decoration-current/40 hover:underline focus:underline focus:outline-none rounded-sm transition-opacity hover:opacity-80 ${className}`}
    >
      {value}
    </button>
  );
}

function CalloutTemplate({ item }: { item: CalloutItem }) {
  return (
    <Item sx="flex-start p-2" item={item}>
      <h1 className="w-full text-xl text-left text-white m-1 p-1 tracking-tight">{item.title}</h1>
      <h2 className="text-lg text-left text-white opacity-90 m-1 p-1">{item.subTitle}</h2>
      <blockquote className="text-lg text-left text-black p-1 m-1">{item.content}</blockquote>
      {item?.link?.label ? (
        <a className="text-md text-left flex flex-row text-white m-1 p-1 border-white border-1" href={item?.link?.url ?? ""}>
          {item.link.label}
          <ArrowSVG />
        </a>
      ) : null}
    </Item>
  )
}

function ContactTemplate({ item }: { item: ContactItem }) {
  const { footer } = useConfiguration();
  const emailAddress = item.emailAddress ?? footer?.emailAddress?.emailAddress;
  const phoneNumber = item.phoneNumber ?? footer?.phoneNumber?.phoneNumber;

  return (
    <Item sx="items-center mb-2 p-2" item={item}>
      {item.title ? (
        <h1 className="px-6 py-2 text-xl text-left text-white">{item.title}</h1>
      ) : null}
      {emailAddress ? (
        <blockquote className="text-xl text-left text-black flex flex-row gap-1.5">
          <span>Email:</span>
          <CopyFieldButton
            value={emailAddress}
            label="email"
            className="text-white hover:text-neutral-300 transition-colors"
          />
        </blockquote>
      ) : null}
      {phoneNumber ? (
        <blockquote className="text-xl text-left text-black flex flex-row gap-1.5">
          <span>Phone:</span>
          <CopyFieldButton
            value={phoneNumber}
            label="phone"
            className="text-white hover:text-neutral-300 transition-colors"
          />
        </blockquote>
      ) : null}
      {item.faxNumber ? (
        <blockquote className="text-xl text-left text-black flex flex-row gap-1.5">
          <span>Fax:</span>
          <CopyFieldButton value={item.faxNumber} label="fax" />
        </blockquote>
      ) : null}
    </Item>
  );
}

function ImageTemplate({ item }: { item: ImageItem }) {
  return (
    <Item item={item}>
      <Image className="object-cover w-full h-full bg-center rounded-sm" {...item} />
    </Item>
  )

}

function DataTemplate({ item }: { item: DataItem }) {
  return (
    <Item sx="flex-start" item={item}>
      <h1 className="text-4xl p-1 m-1">{item.title}</h1>
      <blockquote className="p-1 m-1">{item.content}</blockquote>
    </Item>
  )
}

function HeaderTemplate({ item }: { item: HeaderItem }) {
  return (
    <Item sx="bg-black" item={item} >
      <h1 className="p-2 text-2xl tracking-tight text-center text-white">{item.content}</h1>
    </Item>
  )
}

function TextTemplate({ item }: { item: TextItem }) {
  return (
    <Item item={item} >
      <h2 className="m-1 p-1">{item.content}</h2>
    </Item>
  )
}

const Templates = {
  image: ImageTemplate,
  text: TextTemplate,
  header: HeaderTemplate,
  callout: CalloutTemplate,
  contact: ContactTemplate,
  data: DataTemplate,
};

export default Templates;