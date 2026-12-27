import arquitetura from "@/fotos/arquitetura.jpg";
import aurea from "@/fotos/aurea.jpg";
import bar from "@/fotos/bar.jpg";
import experiencia from "@/fotos/experiencia.jpg";
import horizonte from "@/fotos/horizonte.jpg";
import jardim from "@/fotos/jardim.jpg";
import mata from "@/fotos/mata.jpg";
import resort from "@/fotos/resort.jpg";
import restaurante from "@/fotos/restaurante.jpg";
import spa from "@/fotos/spa.jpg";

export const photos = {
  arquitetura: { src: arquitetura, alt: "Fachada de pedra e madeira entre araucárias" },
  aurea: { src: aurea, alt: "Piscina da Villa Áurea de frente para as montanhas" },
  bar: { src: bar, alt: "Coquetel no balcão do Bruma Bar, à luz de um abajur" },
  experiencia: { src: experiencia, alt: "Pessoa em uma passarela entre araucárias ao nascer do sol" },
  horizonte: { src: horizonte, alt: "Cama da Suíte Horizonte diante de uma janela para a serra com névoa" },
  jardim: { src: jardim, alt: "Suíte Jardim com janelas do piso ao teto voltadas para a mata" },
  mata: { src: mata, alt: "Villa Mata iluminada ao anoitecer, cercada de árvores" },
  resort: { src: resort, alt: "Resort iluminado ao anoitecer, refletido na piscina" },
  restaurante: { src: restaurante, alt: "Salão do Raiz Restaurante com janelas para o jardim" },
  spa: { src: spa, alt: "Piscina térmica interna do spa com vista para a floresta" },
} as const;

export type PhotoName = keyof typeof photos;
