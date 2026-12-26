import styled from 'styled-components';

const Image = styled.img`
  width: auto;
  height: 120px;
  max-width: 100%;
  margin-bottom: 4px;

  [data-theme='dark'] & { filter: brightness(0.88); }
`;

/**
 * Decorative ink illustration; the text beside it carries the meaning. Sized for an empty
 * page by default, and styleable for other uses.
 * `name`: file in public/art, one of 'shelf', 'search', 'download' or 'error' for pages,
 * or 'entry-shelf', 'entry-search' or 'entry-download' for the home buttons.
 */
function InkArt({ name, className }) {
  return <Image className={className} src={`/art/${name}.webp`} alt="" draggable={false} />;
}

export default InkArt;
