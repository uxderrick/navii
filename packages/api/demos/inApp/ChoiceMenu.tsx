import { Menu } from '@base-ui/react/menu';

type Props<T extends string> = {
  label: string;
  options: Record<T, string>;
  value: T;
  change: (value: T) => void;
};

export function ChoiceMenu<T extends string>({ label, options, value, change }: Props<T>) {
  return <Menu.Root>
    <Menu.Trigger aria-label={label + ', ' + options[value]}>{options[value]}
      <svg aria-hidden="true" viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="m4 7 5 5 5-5"/>
      </svg>
    </Menu.Trigger>
    <Menu.Portal><Menu.Positioner align="start" sideOffset={6} style={{zIndex:60}}>
      <Menu.Popup className="app-menu">
        {(Object.keys(options) as T[]).map(key =>
          <Menu.Item key={key} onClick={() => change(key)} aria-current={value === key}>
            {options[key]}{value === key && <span aria-hidden="true">✓</span>}
          </Menu.Item>)}
      </Menu.Popup>
    </Menu.Positioner></Menu.Portal>
  </Menu.Root>;
}
