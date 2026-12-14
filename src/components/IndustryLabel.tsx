import { T } from '../i18n/T';

export type IndustryId =
  | 'culture'
  | 'coffee'
  | 'design'
  | 'technology'
  | 'consulting'
  | 'supplychain'
  | 'space'
  | 'tourism'
  | 'digital'
  | 'education'
  | 'health'
  | 'energy'
  | 'catering';

/**
 * Industry labels live in the members namespace. A switch keeps every key a
 * static literal so the i18n checker can see all of them.
 */
export function IndustryLabel({ id }: { id: IndustryId }) {
  switch (id) {
    case 'culture':
      return <T k="members:industry.culture" />;
    case 'coffee':
      return <T k="members:industry.coffee" />;
    case 'design':
      return <T k="members:industry.design" />;
    case 'technology':
      return <T k="members:industry.technology" />;
    case 'consulting':
      return <T k="members:industry.consulting" />;
    case 'supplychain':
      return <T k="members:industry.supplychain" />;
    case 'space':
      return <T k="members:industry.space" />;
    case 'tourism':
      return <T k="members:industry.tourism" />;
    case 'digital':
      return <T k="members:industry.digital" />;
    case 'education':
      return <T k="members:industry.education" />;
    case 'health':
      return <T k="members:industry.health" />;
    case 'energy':
      return <T k="members:industry.energy" />;
    case 'catering':
      return <T k="members:industry.catering" />;
  }
}
