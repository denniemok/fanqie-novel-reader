import styled from 'styled-components';

const Image = styled.img`
  width: auto;
  height: 120px;
  max-width: 100%;
  margin-bottom: 4px;

  [data-theme='dark'] & { filter: brightness(0.88); }
`;

/**
 * Decorative illustration for a page with nothing to show; the text beside it says why.
 * `name`: file in public/art, one of 'shelf', 'search', 'download' or 'error'.
 */
function StateArt({ name }) {
  return <Image src={`/art/${name}.webp`} alt="" draggable={false} />;
}

export default StateArt;
