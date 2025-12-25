// This layout file is intentionally left blank to allow the Providers from the root layout to be used.
// The actual layout content is handled in the page components to allow for state sharing with the header.

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
