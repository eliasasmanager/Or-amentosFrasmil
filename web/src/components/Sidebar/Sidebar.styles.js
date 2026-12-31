import styled, { css } from "styled-components";
import { colors } from "../../utils/colors.js";

const divider = `1px dashed ${colors.panel}`;

export const Side = styled.aside`
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  width: 280px;
  height: 100vh;
  flex-shrink: 0;
  background: ${colors.surface};
`;

export const Logo = styled.img`
  width: 126px;
  height: auto;
  margin: 32px 24px 24px;
`;

export const Profile = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 24px 24px;
  border-bottom: ${divider};

  & > div {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
  & strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 16px;
    font-weight: 500;
  }
  & span {
    font-size: 13px;
    color: ${colors.textSoft};
  }
  & > svg {
    color: ${colors.textSoft};
  }
`;

export const Avatar = styled.span`
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  background: ${colors.panel};
  font-weight: 500;
`;

export const Nav = styled.nav`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  padding: 24px;
`;

export const Section = styled.p`
  margin: 16px 0 8px;
  font-size: 13px;
  font-weight: 400;
  text-transform: uppercase;
  color: ${colors.textSoft};

  &:first-child {
    margin-top: 0;
  }
`;

export const Item = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: 0;
  border-radius: 12px;
  background: none;
  color: ${colors.textSoft};
  font-size: 16px;
  text-align: left;

  &:hover:not(:disabled) {
    background: ${colors.panel};
  }
  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
  ${({ $active }) =>
    $active &&
    css`
      && {
        background: ${colors.accentSoft};
      }
      color: ${colors.black};
      font-weight: 500;
    `}
  ${({ $danger }) =>
    $danger &&
    css`
      color: ${colors.remove};
    `}
`;

export const Bottom = styled.div`
  padding: 16px 24px;
  border-top: ${divider};
`;
