import { BadgeCheck } from 'lucide-react';
import {
  AdminCard,
  AdminCardHeader,
  Field,
  Toggle,
  SectionDivider,
  C,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
} from './_adminUI';
import { Repeater } from './editorParts';
import { parseFooterCredentials, type FooterCredentials } from '../../lib/footerCredentials';

export function FooterCredentialsCard({
  value,
  onChange,
}: {
  value?: string;
  onChange: (v: string) => void;
}) {
  const credentials = parseFooterCredentials(value);
  const update = (patch: Partial<FooterCredentials>) =>
    onChange(JSON.stringify({ ...credentials, ...patch }));

  return (
    <AdminCard noPad>
      <AdminCardHeader icon={BadgeCheck} title="Footer Credentials" accent={C.blue} />
      <div className="p-5 space-y-5">
        <Toggle
          checked={credentials.visible}
          onChange={(v) => update({ visible: v })}
          label="Show the credentials block in the footer"
        />
        {credentials.visible && (
          <>
            <Field label="Heading">
              <input
                type="text"
                value={credentials.heading}
                onChange={(e) => update({ heading: e.target.value })}
                className={inputCls}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
                placeholder="Credentials"
              />
            </Field>

            <SectionDivider label="Memberships & registrations" />
            <Repeater
              items={credentials.memberships}
              onChange={(memberships) => update({ memberships })}
              itemNoun="Credential"
              newItem={() => ({ title: '', text: '', image: '', visible: true })}
              fields={[
                { key: 'title', label: 'Title', placeholder: 'BASIS Member' },
                { key: 'text', label: 'Description', placeholder: 'Issuer or registration number' },
                { key: 'image', label: 'Logo', type: 'image' },
                { key: 'visible', label: 'On the website', type: 'toggle' },
              ]}
            />

            <SectionDivider label="ISO certifications" />
            <Toggle
              checked={credentials.showCertifications}
              onChange={(v) => update({ showCertifications: v })}
              label="Show the ISO logos"
            />
            {credentials.showCertifications && (
              <Repeater
                items={credentials.certifications}
                onChange={(certifications) => update({ certifications })}
                itemNoun="Certification"
                newItem={() => ({ code: '', year: '', label: '', image: '', visible: true })}
                fields={[
                  { key: 'code', label: 'ISO number', placeholder: '9001' },
                  { key: 'year', label: 'Year', placeholder: '2015' },
                  { key: 'label', label: 'Label under the logo', placeholder: 'Quality' },
                  { key: 'visible', label: 'On the website', type: 'toggle' },
                  {
                    key: 'image',
                    label: 'Logo',
                    type: 'image',
                    hint: 'Square images work best. Leave empty to show a simple drawn seal.',
                    fullWidth: true,
                  },
                ]}
              />
            )}
          </>
        )}
      </div>
    </AdminCard>
  );
}
