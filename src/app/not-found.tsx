import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main id="conteudo" tabIndex={-1} className="outline-none">
      <section
        data-surface="blueprint"
        data-header-theme="blueprint"
        aria-labelledby="erro-titulo"
        className="bg-blueprint relative flex min-h-svh items-center overflow-hidden text-ediv-text"
      >
        <div className="container-site py-32">
          <p aria-hidden="true" className="bp-outline text-[clamp(6rem,3rem+14vw,15rem)] font-[600] font-expanded leading-none tracking-[-0.04em]">
            404
          </p>
          <h1 id="erro-titulo" className="mt-6 text-title max-w-[16ch]">
            Esta página não está na planta.
          </h1>
          <p className="mt-6 max-w-[44ch] text-lead text-ediv-muted">
            O endereço pode ter mudado ou nunca ter existido. Volte para o início para continuar navegando.
          </p>
          <ButtonLink href="/" variant="inverse" transition="nav-back" className="mt-10">
            Voltar para o início
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
